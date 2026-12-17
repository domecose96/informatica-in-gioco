"""Generate the static signature index using only the bundled standard library."""
import importlib, inspect, json, re
catalog = {}
def collect(name, obj):
    entries = {}
    for key in dir(obj):
        if key.startswith('_'):
            continue
        member = getattr(obj,key)
        if inspect.ismodule(member):
            continue
        if not callable(member):
            entries[key] = None
            continue
        try:
            sig = inspect.signature(member)
            params = list(sig.parameters.values())
            if params and params[0].name in ('self','cls'):
                params.pop(0)
            args = str(sig.replace(parameters=params,return_annotation=inspect.Signature.empty))
            args = args.replace(', /)',')').replace(', /,',',')
            args = re.sub(r'<[^>]+>', '...', args)
        except (ValueError,TypeError):
            args = '(…)'
        entries[key] = args
    catalog[name] = entries
for t in (str,int,float,list,dict,tuple,set,bytes,range,bool,complex,frozenset):
    collect(t.__name__,t)
for name in 'math random time datetime statistics collections itertools functools string json re os os.path sys pathlib hashlib decimal fractions csv heapq bisect typing'.split():
    try:
        mod = importlib.import_module(name)
    except ImportError:
        continue
    collect(name,mod)
    for cls in ('Counter','deque','defaultdict','date','datetime','time','timedelta','Path','Random','Decimal','Fraction'):
        if inspect.isclass(getattr(mod,cls,None)):
            collect(name+'.'+cls,getattr(mod,cls))
print(json.dumps(catalog,separators=(',',':')))
