import os
import zipfile

exclude_dirs = {'.git', 'node_modules', 'dist', '.playwright-cli', '.aistudio'}
base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
public_dir = os.path.join(base_dir, 'public')
os.makedirs(public_dir, exist_ok=True)
zip_path = os.path.join(public_dir, 'yesilsaat_project.zip')

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(base_dir):
        dirs[:] = [d for d in dirs if d not in exclude_dirs and not d.startswith('.')]
        for file in files:
            if file.endswith('.zip') or file.startswith('.'):
                continue
            full_path = os.path.join(root, file)
            arcname = os.path.relpath(full_path, base_dir)
            zipf.write(full_path, arcname)

print("Successfully generated ZIP:", zip_path)
