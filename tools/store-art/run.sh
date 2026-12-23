S=$(cd "$(dirname "$0")"; pwd -W); B="$S/../bl/x/blender-5.3.1-windows-x64/blender.exe"; w=$1;h=$2;n=$3;d=$4; shift 4; mkdir -p "$S/$d"
for s in "$@"; do "$B" -b --python-exit-code 1 -P "$S/scene.py" -- $s $w $h $n "$S/$d/$s.png" 2>&1 | grep -E "Traceback|Error:|line [0-9]+, in <mod" ; done; echo done
