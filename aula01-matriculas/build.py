import base64, pathlib
root=pathlib.Path(__file__).parent
s=(root/'src/deck.html').read_text()
fd=pathlib.Path.home()/'.fonts/montserrat'
w={1:400,2:500,3:600,4:700,5:800,6:900}
ff=''.join("@font-face{font-family:'Montserrat';font-weight:%d;font-style:normal;src:url(data:font/ttf;base64,%s) format('truetype');}\n"%(w[i],base64.b64encode((fd/f'm{i}.ttf').read_bytes()).decode()) for i in w)
s=s.replace('/*__FONTS__*/',ff)
foto=base64.b64encode((root.parent/'assets/foto-slide-direita.jpg').read_bytes()).decode()
s=s.replace('__FOTO__','data:image/jpeg;base64,'+foto)
(root/'AULA01_MATRICULAS_SEM_IMPROVISO.html').write_text(s)
print('ok', len(s)//1024, 'KB')
