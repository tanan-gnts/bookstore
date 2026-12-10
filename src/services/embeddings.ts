
export const EMBEDDING_MODEL = "@cf/baai/bge-small-en-v1.5";

export async function generateEmbedding(
    env: Env,
    text: string
): Promise<number[]> {
    const result = await env.AI.run(
        EMBEDDING_MODEL,
        { text: [text] }
    ) as { data?: number[][] };

    const embedding = result.data?.[0];

    if (
        !embedding ||
        embedding.length !== 384 ||
        !embedding.every(Number.isFinite)
    ) {
        throw new Error("Invalid embedding returned by Workers AI.");
    }

    return embedding;
}
