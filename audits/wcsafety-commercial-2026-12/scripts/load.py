import json
D='/tmp/claude-0/s/878469687413/scratchpad/data/'
def L(f):
    t=open(D+f).read(); return json.loads(t[t.find('{'):t.rfind('}')+1])['data']
