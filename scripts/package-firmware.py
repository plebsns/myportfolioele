from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]/"assets"/"files"
folder=root/"firmware"/"RoverBench"
with ZipFile(root/"rover-firmware.zip","w",ZIP_DEFLATED) as z:
    for path in sorted(folder.iterdir()):
        if path.is_file(): z.write(path,"RoverBench/"+path.name)
