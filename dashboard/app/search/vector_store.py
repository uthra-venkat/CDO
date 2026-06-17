import faiss
import numpy as np

index = None
documents = []

def build_index(embeddings, docs):
    global index, documents

    dimension = len(embeddings[0])

    index = faiss.IndexFlatL2(dimension)

    vectors = np.array(embeddings).astype("float32")

    index.add(vectors)

    documents = docs

def search(query_embedding, top_k=5):
    global index, documents

    vector = np.array([query_embedding]).astype("float32")

    distances, indices = index.search(vector, top_k)

    print(distances)
    print(indices)

    results = []

    for idx in indices[0]:
        if idx < len(documents):
            results.append(documents[idx])

    return results