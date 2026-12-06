import re
TOK = {
 'DC2626':'primary','B91C1C':'primary-hover','FEE2E2':'primary-tint','F87171':'primary-soft',
 '111827':'ink','374151':'ink-soft','6B7280':'ink-2','9CA3AF':'ink-3',
 'F9FAFB':'canvas','FFFFFF':'surface','1F2937':'panel','E5E7EB':'line','F3F4F6':'line-2','D1D5DB':'line-strong',
 '3B82F6':'info','DBEAFE':'info-tint','1E40AF':'info-dark','16A34A':'success','DCFCE7':'success-tint','166534':'success-dark',
 'F59E0B':'warning','FEF3C7':'warning-tint','92400E':'warning-dark','991B1B':'danger-dark',
 '7C3AED':'purple','EDE9FE':'purple-tint','0D9488':'teal','1E3A8A':'navy',
}
def color(h, kind):
    h=h.lstrip('#').upper()
    base,a=h[:6],h[6:]
    if a=='00': return 'transparent'
    t=TOK.get(base)
    if t is None: return '[#%s]'%h
    if t=='surface' and kind!='bg': t='white'
    if a:
        v=int(a,16)/255*100; r=round(v)
        return '%s/%d'%(t,r) if abs(v-r)<0.6 else '%s/[%.2f]'%(t,int(a,16)/255)
    return t
def sides(vals):
    v=vals.split('_')
    if len(v)==1: v=v*4
    elif len(v)==2: v=[v[0],v[1],v[0],v[1]]
    elif len(v)==3: v=[v[0],v[1],v[2],v[1]]
    return v
def px(x): return x if x!='0px' and x!='0' else None
def spacing(prefix, vals):
    t,r,b,l=sides(vals); out=[]
    neg=lambda s,x: ('-%s-[%s]'%(s,x[1:])) if x.startswith('-') else '%s-[%s]'%(s,x)
    if t==r==b==l: return [neg(prefix,t)] if px(t) else []
    if t==b and r==l:
        if px(t): out.append(neg(prefix+'y',t))
        if px(r): out.append(neg(prefix+'x',r))
        return out
    if r==l:
        for s,x in (('t',t),('x',r),('b',b)):
            if px(x): out.append(neg(prefix+s,x))
        return out
    for s,x in zip('trbl',(t,r,b,l)):
        if px(x): out.append(neg(prefix+s,x))
    return out
DROP={'box-border','font-[Inter,system-ui,sans-serif]','justify-start','gap-0','text-left','overflow-visible','flex-row','[border-style:solid]'}
def _bw(classes):
    for c in classes:
        if c.startswith('[border-width:'):
            t,r,b,l=sides(c[14:-1]); f=lambda x: float(x.replace('px','') or 0)
            return f(t),f(r),f(b),f(l)
    return 0,0,0,0
def _fmt(v):
    return ('%.2f'%v).rstrip('0').rstrip('.')
def conv(classes):
    # Export pen.dev memberi [box-sizing:content-box] + ukuran yang SUDAH termasuk padding
    # (tetapi belum termasuk border). Normalisasi ke border-box: tambahkan lebar border.
    if '[box-sizing:content-box]' in classes:
        t,r,b,l=_bw(classes); fixed=[]
        for c in classes:
            if c=='[box-sizing:content-box]': continue
            m=re.fullmatch(r'([wh])-\[([0-9.]+)px\]',c)
            if m:
                add=(l+r) if m.group(1)=='w' else (t+b)
                c='%s-[%spx]'%(m.group(1),_fmt(float(m.group(2))+add))
            fixed.append(c)
        classes=fixed
    out=[]
    for c in classes:
        if c in DROP: continue
        m=re.fullmatch(r'\[([a-z-]+):(.*)\]',c)
        if m:
            p,v=m.groups()
            if p=='white-space': out.append('whitespace-'+v); continue
            if p=='flex' and v=='1_1_0': out.append('flex-1'); continue
            if p=='z-index': out.append(('-z-%s'%v[1:]) if v.startswith('-') else 'z-'+v); continue
            if p=='box-sizing' and v=='content-box': out.append('box-content'); continue
            if p=='border-style': out.append('border-'+v); continue
            if p=='border-color': out.append('border-'+color(v,'border')); continue
            if p=='border-width':
                t,r,b,l=sides(v)
                if t==r==b==l: out.append('border' if t=='1px' else 'border-[%s]'%t); continue
                for s,x in zip('trbl',(t,r,b,l)):
                    if px(x): out.append('border-'+s if x=='1px' else 'border-%s-[%s]'%(s,x))
                continue
            if p=='margin': out+=spacing('m',v); continue
            if p=='outline':
                w,st,col=v.split('_',2)
                out.append('outline' if w=='1px' else 'outline-[%s]'%w)
                if st!='solid': out.append('outline-'+st)
                out.append('outline-'+color(col,'outline')); continue
            if p=='outline-offset': out.append('outline-offset-[%s]'%v); continue
            if p=='box-shadow': out.append('shadow-[%s]'%v); continue
            out.append(c); continue
        m=re.fullmatch(r'(bg|text)-\[#([0-9A-Fa-f]{6,8})\]',c)
        if m: out.append('%s-%s'%(m.group(1),color(m.group(2),m.group(1)))); continue
        m=re.fullmatch(r'text-\[([0-9.]+px)\]/\[([^\]]+)\]',c)
        if m:
            out.append('text-[%s]'%m.group(1)); lh=m.group(2)
            if lh!='normal': out.append('leading-[%s]'%lh)
            continue
        m=re.fullmatch(r'p-\[([^\]]+)\]',c)
        if m and '_' in m.group(1): out+=spacing('p',m.group(1)); continue
        if c=='rounded-[999px]': out.append('rounded-full'); continue
        out.append(c)
    # w-[x] h-[x] -> size-[x]
    ws=[c for c in out if re.fullmatch(r'w-\[[0-9.]+px\]',c)]; hs=[c for c in out if re.fullmatch(r'h-\[[0-9.]+px\]',c)]
    if len(ws)==1 and len(hs)==1 and ws[0][2:]==hs[0][2:]:
        i=out.index(ws[0]); out[i]='size-'+ws[0][2:]; out.remove(hs[0])
    return out
