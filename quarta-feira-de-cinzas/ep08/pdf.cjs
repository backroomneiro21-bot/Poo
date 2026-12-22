// node ep08/pdf.cjs — gera o PDF do roteiro do Ep. 8 a partir de roteiro_ep08.html
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, 'roteiro_ep08.html')); await p.waitForTimeout(600);
  await p.pdf({ path: path.join(__dirname, 'QuartaFeiraDeCinzas_Ep08_Roteiro_10min.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">Quarta-Feira de Cinzas · Ep. 8 · <span class=pageNumber></span>/<span class=totalPages></span></div>', margin: { top: '16mm', bottom: '16mm', left: '15mm', right: '15mm' } }); await b.close(); })();
