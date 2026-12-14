"""Optional local face embeddings. No names, network calls or image uploads."""
import sys, json
import face_recognition as fr
im=fr.load_image_file(sys.argv[1]); boxes=fr.face_locations(im, model='hog'); vectors=fr.face_encodings(im, boxes)
print(json.dumps([v.tolist() for v in vectors]))
