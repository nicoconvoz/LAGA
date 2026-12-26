# Auditoría de LAGA 2.5

Material preparado por Yui (ChatGPT, OpenAI) sobre la versión 2.5.0. El informe es [AUDITORIA-LAGA.md](../AUDITORIA-LAGA.md) y se conserva
como lo entregó. Desde la raíz del repositorio:

```sh
python auditoria/entero.py datos/cajas.jsonl control.csv   # comparar con auditoria/entero.csv
node auditoria/traslacion.cjs                              # con el arreglo ya aplicado, termina sin error
node auditoria/prueba.cjs auditoria-laga.html              # prueba de la página
```

- El arreglo (traslacion.patch) ya está aplicado en src/laga25.js. Para ver el error original, usar la versión v2.5.0.
- origen.sha256 identifica los archivos de la versión 2.5.0; los que cambiaron después no coinciden.
- Los datos que el informe ubica en auditoria/ están en datos/, sin copias repetidas. prueba.cjs sólo guarda imágenes si se le indica una
  carpeta; es el único cambio hecho a sus programas.
