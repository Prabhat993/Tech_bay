import os
import random
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from flask import Flask, request, jsonify
from flask_cors import CORS

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------
# MOCK DATA & MODEL STATE
# ---------------------------------------------------------
model_state = {
    'products': [],
    'id_to_index': {},
    'similarity_matrix': None
}

MOCK_USER_PURCHASES = {
    1: [1, 5, 2],
    2: [3, 7, 8],
    3: [2, 9, 10],
    4: [4, 11, 1],
    5: [6, 14, 5],
}

def load_dummy_data():
    """Returns a robust list of dictionary products to build the AI mapping off."""
    return [
        {'id': 1, 'name': 'Apex Pods One', 'description': 'Premium noise cancelling wireless earbuds for music lovers.', 'price': 120.81, 'image_url': 'https://picsum.photos/seed/1/600/600', 'rating': 4.5, 'stock': 10, 'category_name': 'Headphones', 'category_slug': 'headphones'},
        {'id': 2, 'name': 'Quantum SSD Neo', 'description': '1TB fast SSD storage for ultra fast data transfer.', 'price': 108.17, 'image_url': 'https://picsum.photos/seed/2/600/600', 'rating': 4.8, 'stock': 50, 'category_name': 'Storage', 'category_slug': 'storage'},
        {'id': 3, 'name': 'Vertex SSD Lite', 'description': 'Reliable 500GB SSD for everyday computing and storage.', 'price': 349.21, 'image_url': 'https://picsum.photos/seed/3/600/600', 'rating': 4.2, 'stock': 20, 'category_name': 'Storage', 'category_slug': 'storage'},
        {'id': 4, 'name': 'Flux Drive Edge', 'description': 'Compact USB flash drive with robust metal casing.', 'price': 112.05, 'image_url': 'https://picsum.photos/seed/4/600/600', 'rating': 4.0, 'stock': 100, 'category_name': 'Storage', 'category_slug': 'storage'},
        {'id': 5, 'name': 'Ion NAS X', 'description': 'Network attached storage for secure home backups.', 'price': 356.23, 'image_url': 'https://picsum.photos/seed/5/600/600', 'rating': 4.7, 'stock': 5, 'category_name': 'Storage', 'category_slug': 'storage'},
        {'id': 6, 'name': 'SoundWave Max', 'description': 'Over-ear headphones with deep bass and clear treble.', 'price': 89.99, 'image_url': 'https://picsum.photos/seed/6/600/600', 'rating': 4.3, 'stock': 30, 'category_name': 'Headphones', 'category_slug': 'headphones'},
        {'id': 7, 'name': 'Gamer Keyboard Pro', 'description': 'Mechanical gaming keyboard with RGB lighting.', 'price': 129.99, 'image_url': 'https://picsum.photos/seed/7/600/600', 'rating': 4.6, 'stock': 15, 'category_name': 'Accessories', 'category_slug': 'accessories'},
        {'id': 8, 'name': 'Ultra Mouse 4K', 'description': 'High precision wireless mouse for professionals.', 'price': 79.50, 'image_url': 'https://picsum.photos/seed/8/600/600', 'rating': 4.9, 'stock': 40, 'category_name': 'Accessories', 'category_slug': 'accessories'},
        {'id': 9, 'name': '4K Vision Monitor', 'description': 'Stunning 4K display for crisp content creation.', 'price': 450.00, 'image_url': 'https://picsum.photos/seed/9/600/600', 'rating': 4.8, 'stock': 8, 'category_name': 'Monitors', 'category_slug': 'monitors'},
        {'id': 10, 'name': 'Pro Streaming Mic', 'description': 'Studio quality condenser microphone for streaming.', 'price': 149.00, 'image_url': 'https://picsum.photos/seed/10/600/600', 'rating': 4.4, 'stock': 25, 'category_name': 'Accessories', 'category_slug': 'accessories'},
        {'id': 11, 'name': 'BassBoost Speaker', 'description': 'Portable bluetooth speaker with booming bass.', 'price': 59.99, 'image_url': 'https://picsum.photos/seed/11/600/600', 'rating': 4.1, 'stock': 60, 'category_name': 'Speakers', 'category_slug': 'speakers'},
        {'id': 12, 'name': 'Studio Headset Z', 'description': 'Professional headphones for mixing and mastering.', 'price': 299.00, 'image_url': 'https://picsum.photos/seed/12/600/600', 'rating': 4.9, 'stock': 12, 'category_name': 'Headphones', 'category_slug': 'headphones'},
        {'id': 13, 'name': 'Lite Mouse Pad', 'description': 'Smooth glide mouse pad for gaming.', 'price': 19.99, 'image_url': 'https://picsum.photos/seed/13/600/600', 'rating': 4.5, 'stock': 150, 'category_name': 'Accessories', 'category_slug': 'accessories'},
        {'id': 14, 'name': 'Dual Monitor Stand', 'description': 'Sturdy stand to hold two monitors.', 'price': 65.00, 'image_url': 'https://picsum.photos/seed/14/600/600', 'rating': 4.7, 'stock': 20, 'category_name': 'Accessories', 'category_slug': 'accessories'},
    ]

def initialize_model():
    """Generates TfidfVectorizer and cosine correlation matrices at startup internally."""
    print("Initializing AI model with inline dummy data...", flush=True)
    products = load_dummy_data()
    model_state['products'] = products
    
    if len(products) == 0:
        return
    
    # Store ID mapping
    for idx, p in enumerate(products):
        model_state['id_to_index'][p['id']] = idx
        
    df = pd.DataFrame(products)
    
    # Combine text fields for TF-IDF feature extraction
    df['search_features'] = df['name'] + ' ' + df['description'] + ' ' + df['category_name']
    
    # Calculate sparse tfidf matrix
    vectorizer = TfidfVectorizer(stop_words='english')
    tfidf_matrix = vectorizer.fit_transform(df['search_features'])
    
    # Calculate similarity grid purely inline
    model_state['similarity_matrix'] = cosine_similarity(tfidf_matrix)
    print("Model initialized successfully and ready for queries.", flush=True)

# Important: Execute initialization logic before API binds
initialize_model()


# ---------------------------------------------------------
# HELPER FUNCTIONS 
# ---------------------------------------------------------
def _format_products(products_list):
    """Formats raw dict products to frontend expected schema."""
    formatted = []
    for item in products_list:
        formatted.append({
            'id': int(item['id']),
            'name': item['name'],
            'description': item.get('description', ''),
            'price': float(item['price']) if item.get('price') else 0.0,
            'imageUrl': item.get('image_url', ''),
            'rating': float(item['rating']) if item.get('rating') else 4.0,
            'stock': int(item.get('stock', 0)),
            'categoryName': item.get('category_name', ''),
            'categorySlug': item.get('category_slug', ''),
            'similarityScore': float(item.get('similarity_score', 0.0)),
        })
    return formatted


def _get_random_products(n):
    """Fallback: Select N completely random products."""
    products = model_state['products']
    if not products:
        return []
    
    limit = min(n, len(products))
    sample = random.sample(products, limit)
    return _format_products(sample)


def _get_recommendations_from_ids(interest_ids, top_n):
    """Core logic to pool similarity profiles for a list of target DB IDs."""
    id_to_index = model_state['id_to_index']
    similarity_matrix = model_state['similarity_matrix']
    
    if similarity_matrix is None:
        return _get_random_products(top_n)

    valid_indices = []
    for pid in interest_ids:
        if pid in id_to_index:
            valid_indices.append(id_to_index[pid])

    if not valid_indices:
        return _get_random_products(top_n)

    # Average similarity scores for target product group vectors using Numpy
    try:
        avg_similarities = np.mean([similarity_matrix[i] for i in valid_indices], axis=0)
    except Exception as e:
        print("Error computing mean similarities", e)
        return _get_random_products(top_n)

    # Do not recommend items from the source group
    exclude_set = set(valid_indices)
    scored_products = []
    
    # Absolute linear flow control (No premature returns here)
    for idx, score in enumerate(avg_similarities):
        if idx not in exclude_set:
            scored_products.append((idx, score))

    # Sort sequentially and clip bounds
    scored_products.sort(key=lambda x: x[1], reverse=True)
    top_products = scored_products[:top_n]

    results = []
    for idx, score in top_products:
        product_copy = model_state['products'][idx].copy()
        product_copy['similarity_score'] = round(float(score), 4)
        results.append(product_copy)

    return _format_products(results)

# ---------------------------------------------------------
# FLASK ROUTE ENDPOINTS
# ---------------------------------------------------------

@app.route('/api/recommend/similar', methods=['POST'])
def recommend_similar():
    """Provide products identical in metric space to a single root product_id"""
    data = request.get_json() or {}
    product_id = data.get('product_id')
    top_n = int(data.get('top_n', 4))

    if product_id is None:
        return jsonify({'error': 'product_id is required'}), 400

    id_to_index = model_state['id_to_index']
    similarity_matrix = model_state['similarity_matrix']

    if product_id not in id_to_index or similarity_matrix is None:
        return jsonify({'recommendations': _get_random_products(top_n)})

    idx = id_to_index[product_id]
    
    # Get all similarities relative strictly to this product
    sim_scores = list(enumerate(similarity_matrix[idx]))
    sim_scores.sort(key=lambda x: x[1], reverse=True)

    results = []
    for prod_idx, score in sim_scores:
        if prod_idx == idx:
            continue
        
        product_copy = model_state['products'][prod_idx].copy()
        product_copy['similarity_score'] = round(float(score), 4)
        results.append(product_copy)
        
        if len(results) >= top_n:
            break

    return jsonify({'recommendations': _format_products(results)})


@app.route('/api/recommend/user', methods=['POST'])
def recommend_user():
    """Returns AI picks utilizing a simulated hardcoded user tracking array."""
    data = request.get_json() or {}
    user_id = data.get('user_id')
    top_n = int(data.get('top_n', 8))

    if user_id is None:
        return jsonify({'error': 'user_id is required'}), 400

    purchase_ids = MOCK_USER_PURCHASES.get(int(user_id), [])
    if not purchase_ids:
        return jsonify({'recommendations': _get_random_products(top_n)})

    # Pass successfully extracted valid list directly down logic tube
    recommendations = _get_recommendations_from_ids(purchase_ids, top_n)
    return jsonify({'recommendations': recommendations})


@app.route('/api/recommend', methods=['POST'])
def recommend_legacy():
    data = request.get_json() or {}
    viewed_ids = data.get('viewed_ids', [])
    purchase_ids = data.get('purchase_ids', [])
    top_n = int(data.get('top_n', 12))

    all_ids = list(set(viewed_ids + purchase_ids))
    if not all_ids:
        return jsonify({'recommendations': _get_random_products(top_n)})

    recommendations = _get_recommendations_from_ids(all_ids, top_n)
    return jsonify({'recommendations': recommendations})


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'has_model_matrix': model_state['similarity_matrix'] is not None,
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
