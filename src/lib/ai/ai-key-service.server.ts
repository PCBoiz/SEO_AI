import "server-only";

import { AiKeyService } from "@/application/ai/ai-key-service";
import type { AiProviderId } from "@/domain/ai/ai-model-provider";
import { ValidationError } from "@/domain/shared/app-error";
import { NeonAiKeyRepository } from "@/infrastructure/ai/neon-ai-key-repository";
import { SqliteAiKeyRepository } from "@/infrastructure/ai/sqlite-ai-key-repository";
import {
  getUserAiModelProvider,
  listAiProviderStatuses,
} from "@/lib/ai/ai-provider-registry.server";
import { sanitizeProviderErrorMessage } from "@/lib/ai/sanitize-provider-error";
import { databaseAdapter } from "@/lib/db";
import { Vault } from "@/lib/vault";

export function getAiKeyService(): AiKeyService {
  const repository =
    databaseAdapter.kind === "neon"
      ? new NeonAiKeyRepository(databaseAdapter.db)
      : new SqliteAiKeyRepository(databaseAdapter.db);
  return new AiKeyService(repository, getVault());
}

// Xác minh key bằng một lần gọi model rất nhỏ (16 token) với chính key của user.
// Lỗi đi qua `sanitizeProviderErrorMessage` để không lộ khoá.
export async function verifyUserAiKey(
  userId: string,
  provider: AiProviderId,
  modelOverride?: string,
): Promise<{ verified: boolean; message?: string; model?: string }> {
  const service = getAiKeyService();
  const usable = await service.getUsableKey(userId, provider);
  if (!usable) {
    return { verified: false, message: "Chưa có khoá của hãng này." };
  }
  const apiKey = usable.apiKey;
  // Ưu tiên model đang chọn trên UI, rồi model đã lưu, cuối cùng model mặc định.
  const model =
    modelOverride?.trim() ||
    usable.model?.trim() ||
    listAiProviderStatuses().find((status) => status.id === provider)?.model ||
    "";
  try {
    // 256 token: đủ chỗ cho model bật thinking (Gemini 3.x) vẫn trả được text.
    const adapter = getUserAiModelProvider({
      provider,
      model,
      apiKey,
      maxOutputTokens: 256,
    });
    await adapter.generate({
      prompt: "Trả lời đúng một từ: OK",
      maxOutputTokens: 256,
    });
    // Xác minh thành công thì ghi nhớ đúng model vừa test.
    await service.markStatus(userId, provider, "active", true, model);
    return { verified: true, model };
  } catch (error) {
    await service.markStatus(userId, provider, "error", false);
    return { verified: false, message: sanitizeProviderErrorMessage(error, "Chưa thử được khoá. Bấm thử lại.") };
  }
}

function getVault(): Vault {
  const key = process.env.VAULT_ENCRYPTION_KEY?.trim();
  if (!key) {
    throw new ValidationError(
      "VAULT_NOT_CONFIGURED",
      "Vault chưa được cấu hình để lưu API key AI.",
    );
  }
  return new Vault(key);
}
