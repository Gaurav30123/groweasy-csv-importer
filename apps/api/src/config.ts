import "dotenv/config";

export const config = {
  port: Number(process.env.API_PORT ?? 4000),
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  openAiModel: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  batchSize: Number(process.env.AI_BATCH_SIZE ?? 25),
  maxRows: Number(process.env.MAX_ROWS ?? 1000)
};
