import sys, pyarrow.parquet as pq, fsspec, json, os
fs = fsspec.filesystem('http', block_size=2**22, client_kwargs={'trust_env': True})
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for spec in sys.argv[2:]:
    f, row = spec.rsplit(':', 1); row = int(row)
    with fs.open('https://huggingface.co/datasets/0x3/freesound-laion-640k/resolve/main/' + f) as h:
        p = pq.ParquetFile(h); start = 0
        for g in range(p.metadata.num_row_groups):
            n = p.metadata.row_group(g).num_rows
            if row < start + n: break
            start += n
        t = p.read_row_group(g, columns=['audio', 'freesound_id', 'title', 'license', 'username']).slice(row - start, 1).to_pylist()[0]
    a = t['audio']; ext = os.path.splitext(a.get('path') or '')[1] or '.bin'
    name = f"{t['freesound_id']}{ext}"; open(os.path.join(out, name), 'wb').write(a['bytes'])
    print(name, t['license'], t['username'], t['title'], len(a['bytes']))
