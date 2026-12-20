function src(n, book) {
  const name = book.key + '/' + n + '.jpg';
  const inline = $(name);
  if (!inline) return name;
  if (source.has(name)) {
    const cached=source.get(name);
    source.delete(name);
    source.set(name,cached);
  } else {
    const s = atob(inline.textContent.trim());
    const a = new Uint8Array(s.length);
    for(let i=0;i<s.length;i++) a[i]=s.charCodeAt(i);
    source.set(name, URL.createObjectURL(new Blob([a], {type:'image/jpeg'})));
    // Bound the number of extra blob URLs kept alive when reading offline.
    if (source.size>14) {
      const oldest=source.keys().next().value;
      URL.revokeObjectURL(source.get(oldest));
      source.delete(oldest);
    }
  }
  return source.get(name);
}
