# PDF.js

Mozilla PDF.js legacy build, npm package `pdfjs-dist@5.7.284`. The two unmodified modules come from `legacy/build/`. The bundled license is Apache 2.0. Upstream source and documentation are at https://github.com/mozilla/pdf.js.

Only the local reader imports these files, after a file is chosen or a previously saved book is found. The browser receives the library and worker from the same static host. PDF bytes are read from the device.
