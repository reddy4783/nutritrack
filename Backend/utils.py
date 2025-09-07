import pandas as pd
from google.cloud import firestore

def upload_recipes_csv_to_firestore(csv_path: str, collection_name: str = "recipes-data", db: firestore.Client = None):
    try:
        print(f"Uploading recipes from {csv_path} to Firestore collection '{collection_name}'...")
        df = pd.read_csv(csv_path)

        if df.empty:
            print("CSV file is empty. Nothing to upload.")
            return

        batch = db.batch()
        count = 0

        for _, row in df.iterrows():
            # Use RecipeId as doc ID (or Firestore will auto-generate if missing)
            doc_id = str(row["RecipeId"]) if "RecipeId" in row and not pd.isna(row["RecipeId"]) else None
            doc_ref = db.collection(collection_name).document(doc_id) if doc_id else db.collection(collection_name).document()

            # Convert row to dict, drop NaNs
            data = row.dropna().to_dict()

            # Add lowercase field for search
            if "Name" in data and isinstance(data["Name"], str):
                data["NameLower"] = data["Name"].lower().strip()
            else:
                data["NameLower"] = ""

            batch.set(doc_ref, data)
            count += 1

            # Commit every 400 docs (Firestore batch limit)
            if count % 400 == 0:
                batch.commit()
                batch = db.batch()

        # Commit remaining docs
        if count % 400 != 0:
            batch.commit()

        print(f"✅ Uploaded {count} recipes to Firestore collection '{collection_name}'.")
    except Exception as e:
        print(f"❌ Failed to upload recipes: {e}")


def fetch_recipes_in_batches(db: firestore.Client, batch_size: int = 500, collection_name: str = "recipes"):
    recipes_ref = db.collection(collection_name)
    last_doc = None
    total = 0

    while True:
        query = recipes_ref.limit(batch_size)
        if last_doc:
            query = query.start_after(last_doc)

        batch = list(query.stream())
        if not batch:
            break

        for r in batch:
            data = r.to_dict()
            print(data.get("RecipeId"), data.get("Name"))  # adjust field names
            total += 1

        last_doc = batch[-1]  # start next batch after last doc

    print(f"✅ Total recipes fetched: {total}")
