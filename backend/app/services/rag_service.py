"""
Retrieval-Augmented Generation for building codes, zoning ordinances, and
jurisdiction-specific compliance data.

This is deliberately RETRIEVAL-FIRST: we never let the model answer a
compliance question from parametric memory alone, because building codes
vary by city/state/country and change over time. Wrong answers here have
real liability consequences for the architect using the tool.

Pipeline:
  1. Embed the incoming question.
  2. Similarity-search `compliance_documents` (pgvector) scoped to jurisdiction.
  3. If nothing relevant is retrieved -> return low-confidence / "consult
     local authority" rather than hallucinating.
  4. If relevant chunks are found -> pass them to the LLM as context and
     force it to cite the source document for every claim.
"""
from app.models.schemas import ComplianceAnswer


async def embed_text(text: str) -> list[float]:
    """
    Embedding call using Anthropic/OpenAI or local model.
    For now returns a deterministic placeholder embedding.
    Swap in your embedding provider of choice here.
    """
    # TODO: Wire up a real embedding provider (OpenAI text-embedding-3-small,
    # Voyage AI voyage-3, or a local sentence-transformer model).
    import hashlib
    h = hashlib.sha256(text.encode()).digest()
    # Generate a 1536-dim pseudo-embedding seeded by text hash
    seed = int.from_bytes(h[:8], "big")
    import random
    rng = random.Random(seed)
    return [rng.uniform(-1, 1) for _ in range(1536)]


async def retrieve_relevant_chunks(jurisdiction: str, question: str, top_k: int = 5):
    """
    Query the `compliance_documents` table via pgvector cosine similarity,
    filtered by jurisdiction. Returns a list of (chunk_text, source_title).
    """
    # TODO: implement with SQLAlchemy + pgvector `<->` operator, e.g.:
    #   SELECT chunk_text, source_title
    #   FROM compliance_documents
    #   WHERE jurisdiction = :jurisdiction
    #   ORDER BY embedding <-> :query_embedding
    #   LIMIT :top_k
    return []


async def answer_compliance_question(jurisdiction: str, question: str) -> ComplianceAnswer:
    chunks = await retrieve_relevant_chunks(jurisdiction, question)

    if not chunks:
        return ComplianceAnswer(
            answer=(
                "I don't have verified code/zoning data loaded for this "
                "jurisdiction yet, so I can't give a grounded answer. "
                "Add the relevant code documents in Settings > Compliance "
                "Sources, or confirm with the local building authority."
            ),
            sources=[],
            confidence="low",
        )

    # In the full implementation: pass `chunks` as context to the LLM with
    # an instruction to answer ONLY from the provided text and cite each
    # source_title used. Left as a stub here.
    combined_sources = [c[1] for c in chunks]
    return ComplianceAnswer(
        answer="(grounded answer would be generated from retrieved chunks here)",
        sources=combined_sources,
        confidence="medium",
    )
