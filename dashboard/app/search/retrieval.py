from app.search.embeddings import generate_embedding
from app.search.vector_store import search

def retrieve(query: str):
    embedding = generate_embedding(query)

    return search(embedding)