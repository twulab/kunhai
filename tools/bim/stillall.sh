# all high quality pictures, one after the other: sh stillall.sh <samples> <w> <h> names...
cd /home/user/work/b; S=$1; W=$2; H=$3; shift 3
for n in "$@"; do
  case $n in whale) A="219 -166 124 36 48 2 50";; *) A="";; esac
  python3 stills.py $n $S $W $H $A > still-$n.log 2>&1; python3 finish.py $n >> still-$n.log 2>&1
done
echo ALLDONE >> still-$n.log
