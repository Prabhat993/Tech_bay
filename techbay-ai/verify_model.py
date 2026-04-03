import pickle
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'recommendation_model.pkl')

with open(MODEL_PATH, 'rb') as f:
    m = pickle.load(f)

print("=" * 55)
print("  TRAINED MODEL VERIFICATION")
print("=" * 55)
print(f"  File: {MODEL_PATH}")
print(f"  File size: {os.path.getsize(MODEL_PATH) / (1024*1024):.2f} MB")
print(f"  Version: {m['version']}")
print(f"  Trained at: {m['trained_at']}")
print(f"  Total products: {m['product_count']}")
print(f"  TF-IDF features: {m['feature_count']}")
print(f"  TF-IDF matrix: {m['tfidf_matrix'].shape}")
print(f"  Similarity matrix: {m['similarity_matrix'].shape}")
print(f"  Vocabulary size: {len(m['vectorizer'].vocabulary_)}")
print()

# Show top recommendations for product ID 1
test_id = 1
idx = m['id_to_index'][test_id]
product = m['products'][idx]
print(f"  TEST: Recommendations for '{product['name']}' ({product['category_name']})")
print(f"  " + "-" * 50)

sims = list(enumerate(m['similarity_matrix'][idx]))
sims.sort(key=lambda x: x[1], reverse=True)

for rank, (pidx, score) in enumerate(sims[1:6], 1):
    rec = m['products'][pidx]
    print(f"  {rank}. {rec['name']} ({rec['category_name']}) "
          f"- ${float(rec['price']):.2f} [score: {score:.4f}]")

print()
print("  STATUS: MODEL IS TRAINED AND READY")
print("=" * 55)
