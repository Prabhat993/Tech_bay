"""
TechBay AI Recommendation Model Trainer
========================================
Connects to MySQL, builds TF-IDF + Cosine Similarity model,
and saves as a .pkl file for production use.

Usage: python train_model.py
"""

import pickle
import os
import time
import mysql.connector
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime

DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': 'Prabh@1234',
    'database': 'techbay_db'
}

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
MODEL_PATH = os.path.join(MODEL_DIR, 'recommendation_model.pkl')


def load_products_from_db():
    """Load all products from MySQL database."""
    print("[1/5] Connecting to MySQL database...")
    conn = mysql.connector.connect(**DB_CONFIG)
    query = """
        SELECT p.id, p.name, p.description, p.price, p.image_url,
               p.rating, p.stock,
               c.name AS category_name, c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.id
    """
    df = pd.read_sql(query, conn)
    conn.close()
    print(f"    ✓ Loaded {len(df)} products from database")
    return df


def build_feature_matrix(df):
    """Build TF-IDF feature matrix from product text data."""
    print("[2/5] Building combined feature text...")

    # Combine multiple text fields for richer features
    df['combined_features'] = (
        df['name'].fillna('') + ' ' +
        df['name'].fillna('') + ' ' +               # name weighted 2x
        df['description'].fillna('') + ' ' +
        df['category_name'].fillna('') + ' ' +
        df['category_name'].fillna('') + ' ' +       # category weighted 2x
        df['category_slug'].fillna('') + ' ' +
        df.apply(lambda row: _price_bucket(row['price']), axis=1) + ' ' +
        df.apply(lambda row: _rating_bucket(row['rating']), axis=1)
    )

    print("[3/5] Training TF-IDF Vectorizer...")
    vectorizer = TfidfVectorizer(
        stop_words='english',
        max_features=5000,
        ngram_range=(1, 2),          # unigrams and bigrams
        min_df=2,                     # ignore very rare terms
        max_df=0.95,                  # ignore terms in >95% of docs
        sublinear_tf=True             # apply log normalization
    )
    tfidf_matrix = vectorizer.fit_transform(df['combined_features'])

    print(f"    ✓ TF-IDF matrix shape: {tfidf_matrix.shape}")
    print(f"    ✓ Vocabulary size: {len(vectorizer.vocabulary_)}")
    return vectorizer, tfidf_matrix


def compute_similarity_matrix(tfidf_matrix):
    """Pre-compute full cosine similarity matrix."""
    print("[4/5] Computing cosine similarity matrix...")
    similarity_matrix = cosine_similarity(tfidf_matrix, tfidf_matrix)
    print(f"    ✓ Similarity matrix shape: {similarity_matrix.shape}")
    return similarity_matrix


def _price_bucket(price):
    """Convert price to categorical bucket for feature engineering."""
    price = float(price) if price else 0
    if price < 50: return 'budget_price'
    elif price < 200: return 'low_price'
    elif price < 500: return 'mid_price'
    elif price < 1000: return 'high_price'
    elif price < 2000: return 'premium_price'
    else: return 'luxury_price'


def _rating_bucket(rating):
    """Convert rating to categorical bucket."""
    rating = float(rating) if rating else 4.0
    if rating >= 4.5: return 'top_rated'
    elif rating >= 4.0: return 'well_rated'
    elif rating >= 3.5: return 'average_rated'
    else: return 'low_rated'


def save_model(products_df, vectorizer, tfidf_matrix, similarity_matrix):
    """Save trained model components as .pkl file."""
    print("[5/5] Saving model to .pkl file...")

    os.makedirs(MODEL_DIR, exist_ok=True)

    # Store product metadata for recommendation lookup
    product_data = products_df[[
        'id', 'name', 'description', 'price', 'image_url',
        'rating', 'stock', 'category_name', 'category_slug'
    ]].to_dict('records')

    # Product ID → index mapping for fast lookup
    id_to_index = {int(row['id']): idx for idx, row in enumerate(product_data)}

    model = {
        'vectorizer': vectorizer,
        'tfidf_matrix': tfidf_matrix,
        'similarity_matrix': similarity_matrix,
        'products': product_data,
        'id_to_index': id_to_index,
        'product_count': len(product_data),
        'feature_count': tfidf_matrix.shape[1],
        'trained_at': datetime.now().isoformat(),
        'version': '1.0.0',
    }

    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f, protocol=pickle.HIGHEST_PROTOCOL)

    file_size_mb = os.path.getsize(MODEL_PATH) / (1024 * 1024)
    print(f"    ✓ Model saved to: {MODEL_PATH}")
    print(f"    ✓ File size: {file_size_mb:.2f} MB")

    return model


def validate_model(model):
    """Run quick validation on the trained model."""
    print("\n" + "=" * 50)
    print("MODEL VALIDATION")
    print("=" * 50)

    # Test: Get recommendations for product ID 1
    test_product_id = 1
    if test_product_id in model['id_to_index']:
        idx = model['id_to_index'][test_product_id]
        product = model['products'][idx]
        print(f"\nTest product: {product['name']} ({product['category_name']}) - ${product['price']}")

        # Get top 5 similar products
        sim_scores = list(enumerate(model['similarity_matrix'][idx]))
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)

        print("\nTop 5 recommendations:")
        for rank, (prod_idx, score) in enumerate(sim_scores[1:6], 1):
            rec = model['products'][prod_idx]
            print(f"  {rank}. {rec['name']} ({rec['category_name']}) "
                  f"- ${rec['price']} [similarity: {score:.4f}]")

    # Category distribution
    categories = {}
    for p in model['products']:
        cat = p['category_name']
        categories[cat] = categories.get(cat, 0) + 1

    print(f"\nCategory distribution:")
    for cat, count in sorted(categories.items(), key=lambda x: -x[1]):
        print(f"  {cat}: {count} products")

    print(f"\nModel version: {model['version']}")
    print(f"Trained at: {model['trained_at']}")
    print(f"Total products: {model['product_count']}")
    print(f"Feature dimensions: {model['feature_count']}")


def main():
    print("=" * 50)
    print("TechBay AI - Model Training Pipeline")
    print("=" * 50)
    start = time.time()

    # Step 1: Load data
    df = load_products_from_db()

    if df.empty:
        print("ERROR: No products found. Run Spring Boot DataSeeder first!")
        return

    # Step 2-3: Build features
    vectorizer, tfidf_matrix = build_feature_matrix(df)

    # Step 4: Compute similarity
    similarity_matrix = compute_similarity_matrix(tfidf_matrix)

    # Step 5: Save model
    model = save_model(df, vectorizer, tfidf_matrix, similarity_matrix)

    elapsed = time.time() - start
    print(f"\n✅ Training complete in {elapsed:.2f}s")

    # Validate
    validate_model(model)


if __name__ == '__main__':
    main()
