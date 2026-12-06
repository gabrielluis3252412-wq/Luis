#!/bin/bash
cd "$(dirname "$0")"; L=/tmp/claude-0/s/295886051950/scratchpad/queue.log
while ! grep -q QUEUE-DONE $L; do sleep 30; done
/opt/zv/bin/python set_street.py -- blue st_mom st_quiet
echo QUEUE2-DONE
