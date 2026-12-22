// Ep. 8 "Quarta-Feira de Cinzas" (FINAL) — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep08.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'b01+0.5' (depois da fala) / 'b01-0.3' (antes) / 'b01@0.5' (0,5 s depois que a fala começa) / 'fim-1'
export const SEQ = [
  // 1 — QUEM DANÇA COM A VÓ (sarjeta da Av. Vital Brasil, domingo 21h22)
  { id: 'grade', d: 5.4, mus: ['fio', 0.55], sfx: [['garoa', 0, 0.35], ['zumbido', 0, 0.5], ['tilinta', 0.2, 0.9], ['tilinta', 1.3, 0.7], ['coracao_lento', 0.1, 0.7], ['sapatao', 2.55, 1.0], ['tilinta', 4.3, 0.5]] },
  { id: 'devolve', L: ['v01', 'br01'], pre: 1.5, gap: 0.6, post: 0.5, mus: ['fio', 0.5], sfx: [['garoa', 0, 0.5], ['porta_suv', 0.15, 0.8], ['motos_longe', 0.8, 0.6]] },
  { id: 'joga', L: ['v02'], pre: 1.9, post: 0.8, mus: ['fio', 0.4], sfx: [['garoa', 0, 0.45], ['pano', 0.7, 0.5], ['motos_longe', 0, 0.6]] },
  { id: 'cura', L: ['br02', 'v03'], pre: 0.5, gap: 0.7, post: 1.4, mus: ['fio', 0.5], sfx: [['garoa', 0, 0.4], ['motos_longe', 0, 0.7], ['grave', 'v03+0.1', 0.8]] },
  { id: 'danca', L: ['k01'], pre: 2.9, post: 1.2, mus: ['fio', 0.5], sfx: [['garoa', 0, 0.45], ['tilinta', 0.2, 0.5], ['moto_passa', 0.9, 0.6], ['freada', 1.4, 0.4], ['passos_corre', 1.7, 0.8], ['frig_leve', 2.6, 0.6]] },
  { id: 'filha', L: ['br03'], pre: 1.8, post: 0.9, mus: ['anil8', 0.45], sfx: [['garoa', 0, 0.4], ['respira', 0.5, 0.5]] },
  { id: 'entrega', L: ['br04'], pre: 2.1, post: 0.6, mus: ['anil8', 0.5], sfx: [['garoa', 0, 0.4], ['joelho', 0.6, 0.7], ['tubo_mao', 1.7, 0.9]] },
  { id: 'demitido', L: ['v04', 'br05'], pre: 0.12, gap: 0.45, post: 0.7, mus: ['anil8', 0.3], sfx: [['garoa', 0, 0.4], ['chapeu', 'br05+0.05', 0.6]] },
  { id: 'pega', L: ['ja01', 't01'], pre: 0.7, gap: 0.12, post: 0.45, mus: ['fio', 0.5], sfx: [['garoa', 0, 0.4], ['freada', 0.05, 0.8], ['motores', 0, 0.6]] },
  { id: 'internet', L: ['v05'], pre: 0.4, post: 1.3, mus: ['fio', 0.6], sfx: [['garoa', 0, 0.5], ['vento', 0, 0.3], ['grave', 'v05+0.1', 0.9]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 4.4, mus: ['abre', 0.8], sfx: [['titulo', 0.0, 1.0]] },
  // 3 — VIVA (laboratório, 22h20)
  { id: 'abraco', d: 5.6, mus: ['gotas', 0.5], sfx: [['porta_lab', 0.2, 0.7], ['passos_corre', 0.4, 0.5], ['abraca', 1.6, 0.6], ['vidro_poe', 4.2, 0.8], ['lab', 0, 0.5]] },
  { id: 'vinte', L: ['j01'], pre: 3.3, post: 0.4, mus: ['gotas', 0.5], sfx: [['lab', 0, 0.5], ['bip', 0.9, 0.7], ['bip_baixo', 1.7, 0.7], ['bip_baixo', 2.5, 0.8]] },
  { id: 'vinteum', L: ['h01'], pre: 0.35, post: 1.2, mus: ['gotas', 0.4], sfx: [['lab', 0, 0.45]] },
  { id: 'viva', L: ['h02'], pre: 5.4, post: 2.0, mus: ['nada', 0], sfx: [['lab', 0, 0.35], ['coracao_lento', 0.3, 0.7], ['analise', 0.4, 0.5], ['bolha', 1.8, 0.4], ['viavel', 4.0, 1.0]] },
  { id: 'ainda', L: ['t02'], pre: 3.0, post: 0.9, mus: ['alivio8', 0.45], sfx: [['lab', 0, 0.25], ['toque', 2.0, 0.3], ['pano', 0.6, 0.35]] },
  { id: 'tresdias', L: ['j02'], pre: 0.4, post: 0.5, mus: ['alivio8', 0.4], sfx: [['lab', 0, 0.5], ['bolha', 0.2, 0.7], ['bolha', 2.2, 0.6]] },
  { id: 'aguenta', L: ['t03', 'h03'], pre: 0.3, gap: 0.8, post: 0.9, mus: ['alivio8', 0.3], sfx: [['lab', 0, 0.3], ['janela_abre', 'h03-0.7', 0.0]] },
  { id: 'silencio', d: 8.4, mus: ['vidro', 0.5], sfx: [['garoa', 0, 0.45], ['gelo_estala', 2.2, 0.5], ['gelo_estala', 5.1, 0.4], ['pinga', 3.4, 0.6], ['pinga', 6.6, 0.5], ['tique', 7.0, 0.5]] },
  // 4 — O MUSEU (três noites)
  { id: 'museu', L: ['n01'], pre: 0.8, post: 6.6, mus: ['vidro', 0.65], sfx: [['garoa', 0, 0.4], ['vento', 0, 0.35], ['pinga', 1.2, 0.5], ['gelo_estala', 4.0, 0.5], ['pinga', 6.4, 0.5], ['sino_longe', 8.4, 0.5], ['gelo_estala', 9.8, 0.4]] },
  { id: 'dorme', d: 4.8, mus: ['vidro', 0.45], sfx: [['lab', 0, 0.4], ['respira', 0.4, 0.35], ['pano', 2.0, 0.6]] },
  { id: 'fila', d: 5.4, mus: ['luto8', 0.5], sfx: [['garoa', 0, 0.3], ['passos_lentos', 0, 0.5], ['bandeira', 0.6, 0.5]] },
  { id: 'bone', L: ['b01'], pre: 3.2, post: 0.5, mus: ['luto8', 0.5], sfx: [['garoa', 0, 0.3], ['porta_cam', 0.3, 0.6], ['pano', 2.4, 0.4]] },
  { id: 'endereco', L: ['t04'], pre: 2.8, post: 1.4, mus: ['luto8', 0.55], sfx: [['garoa', 0, 0.3], ['pano', 0.8, 0.5], ['respira', 1.6, 0.4]] },
  // 5 — O GELO DO TIÃO (pátio, quarta-feira 9h)
  { id: 'patio', d: 3.8, mus: ['oper', 0.55], sfx: [['garoa', 0, 0.25], ['patio_amb', 0, 0.7], ['diesel', 0, 0.5], ['bip', 1.0, 0.3], ['garrafas', 1.6, 0.6]] },
  { id: 'oitograus', L: ['j03'], pre: 0.3, post: 0.4, mus: ['oper', 0.4], sfx: [['patio_amb', 0, 0.45], ['garrafas', 0.3, 0.4]] },
  { id: 'semgelo', L: ['ja02'], pre: 0.35, post: 1.1, mus: ['oper', 0.3], sfx: [['patio_amb', 0, 0.35], ['bau_abre', 0.1, 0.6]] },
  { id: 'chia', L: ['c01'], pre: 1.7, post: 1.8, mus: ['nada', 0], sfx: [['garoa', 0, 0.3], ['px', 0.5, 0.9], ['px_fim', 'c01+0.1', 0.7], ['bandeira', 0.2, 0.4]] },
  { id: 'rapidinho', L: ['t05', 'c02'], pre: 2.5, gap: 1.0, post: 1.1, mus: ['ti1', 0.3], sfx: [['garoa', 0, 0.25], ['porta_cam', 0.5, 0.6], ['px', 1.9, 0.6], ['px_fim', 't05+0.1', 0.6], ['px', 'c02-0.4', 0.6], ['px_fim', 'c02+0.1', 0.6]] },
  { id: 'portao', d: 5.2, mus: ['tiao', 0.75], sfx: [['portao_abre', 0.1, 0.9], ['buzinao', 1.3, 0.9], ['caminhoes', 0.8, 0.9], ['freio_ar', 4.4, 0.7]] },
  { id: 'atrasou', L: ['c03'], pre: 2.0, post: 0.5, mus: ['tiao', 0.55], sfx: [['diesel', 0, 0.45], ['porta_cam', 1.1, 0.7], ['freio_ar', 0.2, 0.6]] },
  { id: 'quilo', L: ['j04'], pre: 0.3, post: 0.4, mus: ['tiao', 0.45], sfx: [['diesel', 0, 0.3], ['frio_bau', 0, 0.5]] },
  { id: 'buscar', L: ['c04'], pre: 0.4, post: 1.4, mus: ['tiao', 0.5], sfx: [['diesel', 0, 0.2], ['frig_leve', 'c04+0.3', 0.4], ['respira', 'c04+0.6', 0.4]] },
  { id: 'quanto', L: ['t06', 'c05'], pre: 0.4, gap: 0.5, post: 0.7, mus: ['tiao', 0.5], sfx: [['diesel', 0, 0.2]] },
  { id: 'corrente', d: 4.8, mus: ['tiao', 0.8], sfx: [['gelo_saco', 0.3, 0.7], ['gelo_saco', 1.1, 0.7], ['gelo_saco', 1.9, 0.7], ['gelo_saco', 2.7, 0.7], ['moto_liga', 3.4, 0.7], ['motores', 3.7, 0.7], ['buzinaco', 4.2, 0.4]] },
  // 6 — VENENO
  { id: 'veneno', L: ['v06'], pre: 1.1, post: 0.8, mus: ['vilao', 0.55], sfx: [['notif_massa', 0.0, 0.9], ['live_on', 1.0, 0.5], ['caixa', 'v06+0.05', 0.6]] },
  { id: 'campainha', L: ['ja03'], pre: 1.9, post: 0.3, mus: ['vilao', 0.25], sfx: [['campainha', 0.7, 0.9], ['trinco', 1.5, 0.7]] },
  { id: 'porta', L: ['dn01'], pre: 0.2, post: 1.6, mus: ['vilao', 0.25], sfx: [['zumbi_porta', 0.6, 0.35], ['chinelo_voa', 'dn01+0.2', 0.8], ['chinelo_bate', 'dn01+0.48', 1.0], ['porta_bate', 'dn01+0.95', 1.0]] },
  { id: 'tapete', L: ['ja04'], pre: 0.7, post: 0.7, mus: ['nada', 0], sfx: [['gelo_saco', 0.3, 0.6], ['respira', 0.1, 0.4], ['predio_amb', 0, 0.4]] },
  { id: 'portas', L: ['ja05'], pre: 3.6, post: 0.5, mus: ['derrota', 0.5], sfx: [['porta_bate', 0.05, 0.8], ['porta_bate', 0.55, 0.8], ['porta_bate', 1.0, 0.85], ['porta_bate', 1.4, 0.9], ['porta_bate', 1.75, 0.9], ['bip_baixo', 2.1, 0.6], ['bip_baixo', 2.6, 0.7], ['bip_baixo', 3.1, 0.8], ['px', 'ja05-0.3', 0.4], ['px_fim', 'ja05+0.1', 0.5]] },
  { id: 'dificil', L: ['h04'], pre: 0.4, post: 0.5, mus: ['derrota', 0.45], sfx: [['lab', 0, 0.3]] },
  { id: 'facil', L: ['k02', 'h05', 'k03'], pre: 0.25, gap: [0.45, 0.45], post: 0.45, mus: ['derrota', 0.3], sfx: [['lab', 0, 0.3]] },
  { id: 'lente', L: ['k04'], pre: 1.2, post: 1.0, mus: ['nada', 0], sfx: [['clique', 0.5, 0.6], ['pano', 0.8, 0.4], ['bip', 'k04+0.5', 0.4]] },
  // 7 — ABRE A JANELA
  { id: 'live1', L: ['h06'], pre: 1.5, post: 0.6, mus: ['live', 0.35], sfx: [['live_on', 0.1, 0.8]] },
  { id: 'live2', L: ['h07'], pre: 0.2, post: 0.6, mus: ['live', 0.45], sfx: [] },
  { id: 'live3', L: ['h08'], pre: 0.25, post: 0.7, mus: ['live', 0.55], sfx: [] },
  { id: 'live4', L: ['h09'], pre: 0.3, post: 0.4, mus: ['live', 0.6], sfx: [['zumbi_porta', 0.4, 0.3], ['zumbi_porta', 4.8, 0.3]] },
  { id: 'live5', L: ['h10'], pre: 0.3, post: 0.9, mus: ['live', 0.7], sfx: [['garoa', 2.4, 0.3]] },
  { id: 'abre', d: 8.6, mus: ['nada', 0], sfx: [['predio_amb', 0, 0.4], ['trinco', 0.5, 0.8], ['gelo_mexe', 1.7, 0.6], ['cadeira', 3.1, 0.8], ['porta_range', 3.7, 0.7], ['rosnado', 4.0, 0.4], ['spray', 5.3, 1.0], ['cura_som', 5.8, 0.9], ['cai_corpo', 7.0, 0.7]] },
  { id: 'astronauta', L: ['l01'], pre: 1.0, post: 3.4, mus: ['janela', 0.7], sfx: [['abraca', 'l01+0.6', 0.7], ['janela_abre', 'l01+2.2', 1.0], ['garoa', 'l01+2.2', 0.5]] },
  { id: 'trio', L: ['k05'], pre: 2.5, post: 0.6, mus: ['caixa_rufa', 0.7], sfx: [['garoa', 0, 0.3], ['trio_ronca', 0, 0.7], ['mic', 2.3, 0.5]] },
  { id: 'folioes', d: 4.2, mus: ['marcha', 1.0], sfx: [['horda', 0, 0.45], ['multidao', 0, 0.35]] },
  { id: 'bombeiro', L: ['b06', 'bo01', 'bo02'], pre: 0.7, gap: [0.12, -1.95], post: 0.5, mus: ['marcha', 0.7], sfx: [['esguicho_liga', 'b06+0.0', 0.9], ['esguicho', 'b06+0.3', 0.9]] },
  { id: 'nevoa', d: 4.4, mus: ['marcha', 1.0], sfx: [['esguicho', 0, 1.0], ['cura_som', 1.2, 0.8]] },
  { id: 'janelas', d: 8.2, mus: ['marcha_alta', 1.0], sfx: [['janela_abre', 0.5, 1.0], ['janela_abre', 1.5, 0.9], ['janela_abre', 2.0, 0.9], ['janelas_varias', 2.6, 1.0], ['vivas_longe', 4.6, 0.6], ['garoa', 0, 0.3]] },
  { id: 'acordam', d: 5.6, mus: ['marcha_alta', 0.8], sfx: [['cai_fila', 0.4, 0.8], ['cura_som', 0.6, 0.8], ['gente_acorda', 2.6, 0.7], ['garoa', 0, 0.3]] },
  // 8 — CABE TODO MUNDO
  { id: 'ultima', L: ['v07'], pre: 0.7, post: 0.4, mus: ['marcha_longe', 0.4], sfx: [['megafone', 0.1, 0.5]] },
  { id: 'clientes', L: ['v08'], pre: 1.6, post: 0.3, mus: ['marcha_longe', 0.3], sfx: [['rosnado', 0.2, 0.7], ['horda', 0.4, 0.5]] },
  { id: 'mordem', d: 5.6, mus: ['mordida8', 0.7], sfx: [['mordida', 0.35, 1.0], ['mordida', 0.95, 0.9], ['spray', 1.8, 0.9], ['spray', 2.4, 0.9], ['porta_suv', 3.6, 1.0], ['esguicho', 4.2, 0.5], ['maos_vidro', 4.3, 0.6]] },
  { id: 'karma', L: ['k06', 'v09'], pre: 0.5, gap: 0.6, post: 1.0, mus: ['mordida8', 0.3], sfx: [['mic', 0.2, 0.4], ['maos_vidro', 'v09-0.3', 0.4]] },
  { id: 'dez', d: 2.6, mus: ['nada', 0], sfx: [['tique', 0, 0.9], ['grave', 0.1, 0.8]] },
  { id: 'valdoz', d: 6.6, mus: ['caixinha', 0.6], sfx: [['garoa', 0, 0.5], ['porta_suv', 0.8, 0.8], ['passos_lentos', 1.8, 0.4], ['pinga', 5.2, 0.7], ['pinga', 6.0, 0.7]] },
  { id: 'secou', L: ['b02'], pre: 1.7, post: 0.5, mus: ['nada', 0], sfx: [['garoa', 0, 0.5], ['pinga', 0.2, 0.8], ['gelo_mexe', 0.9, 0.5]] },
  { id: 'farinha', L: ['k07', 'b03'], pre: 1.2, gap: 1.0, post: 0.4, mus: ['nada', 0], sfx: [['garoa', 0, 0.5]] },
  { id: 'cabe', L: ['k08'], pre: 4.8, post: 1.5, mus: ['vo8', 0.5], sfx: [['garoa', 0, 0.4], ['respira', 0.8, 0.4], ['eco_vo', 2.1, 0.7]] },
  { id: 'psst', d: 3.7, mus: ['vo8', 0.5], sfx: [['garoa', 0, 0.4], ['spray', 0.9, 1.0], ['cura_som', 1.3, 0.8], ['cai_corpo', 2.4, 0.9]] },
  { id: 'porque', L: ['v10', 'k09'], pre: 2.0, gap: 2.7, post: 2.0, mus: ['vo8', 0.4], sfx: [['garoa', 0, 0.5], ['caixinha_poe', 'v10+1.9', 0.6]] },
  { id: 'taxa', L: ['t07', 'br06'], pre: 0.6, gap: 0.35, post: 1.0, mus: ['nada', 0], sfx: [['garoa', 0, 0.3], ['bip', 0.3, 0.6], ['sirene', 't07+0.1', 0.4], ['algema', 'br06+0.3', 0.8]] },
  // 9 — ENTREGA CONCLUÍDA
  { id: 'xote', L: ['k10'], pre: 0.6, post: 0.5, mus: ['nada', 0], sfx: [['multidao', 0, 0.35], ['mic', 0.1, 0.4]] },
  { id: 'forro', d: 5.2, mus: ['xote', 1.0], sfx: [['vivas_longe', 0.2, 0.5], ['garoa', 0, 0.2]] },
  { id: 'avisou', L: ['re01', 'h11'], pre: 0.4, gap: 0.8, post: 0.9, mus: ['xote', 0.4], sfx: [['multidao', 0, 0.2]] },
  { id: 'concluir', d: 9.8, mus: ['xote_longe', 0.6], sfx: [['toque', 1.2, 0.8], ['concluida', 1.4, 1.0], ['notif', 4.4, 0.7], ['notif', 5.2, 0.7], ['pano', 6.8, 0.6], ['moto_liga', 8.0, 0.9], ['moto_so', 8.6, 0.7]] },
  // 10 — ACORDADA (Guarulhos, 16h)
  { id: 'guarulhos', d: 5.8, mus: ['nada', 0], sfx: [['garoa', 0, 0.5], ['moto_para', 0.0, 0.8], ['cadeado', 3.4, 0.6], ['porta_range', 4.4, 0.6]] },
  { id: 'acordada', L: ['bi01'], pre: 2.0, post: 0.8, mus: ['nada', 0], sfx: [['garoa', 0, 0.5]] },
  { id: 'boneverde', L: ['t08'], pre: 3.4, post: 1.2, mus: ['nada', 0], sfx: [['garoa', 0, 0.45], ['joelho', 0.6, 0.5], ['pano', 2.2, 0.5]] },
  { id: 'play', L: ['m10'], pre: 1.9, post: 0.5, mus: ['mari', 0.22], sfx: [['garoa', 0, 0.4], ['toque', 1.2, 0.8]] },
  { id: 'abraca', d: 13.0, mus: ['nada', 0], sfx: [['telhado', 0, 0.75], ['pinga', 3.1, 0.4], ['pano', 4.2, 0.4], ['pinga', 8.3, 0.4], ['pinga', 11.0, 0.35]] },
  // 11 — IDA E VOLTA (nenhuma palavra, nenhuma música)
  { id: 'volta', d: 10.0, mus: ['nada', 0], sfx: [['cg_estrada', 0, 0.9], ['vento', 0, 0.55], ['garoa', 0, 0.3], ['caminhao_passa', 6.8, 0.5]] },
  { id: 'cruzes', d: 6.4, mus: ['nada', 0], sfx: [['vento_serra', 0, 0.7], ['moto_para', 0.0, 0.7], ['passaros', 1.4, 0.5], ['passos_lentos', 2.2, 0.4]] },
  { id: 'friga', d: 5.8, mus: ['nada', 0], sfx: [['vento_serra', 0, 0.7], ['passaros', 0.4, 0.4], ['frig_cruz', 2.0, 0.8]] },
  { id: 'estrelas', d: 9.4, mus: ['nada', 0], sfx: [['vento_serra', 0, 0.55], ['estrela1', 1.4, 0.8], ['estrela2', 2.3, 0.8], ['estrela3', 3.2, 0.8], ['estrela4', 4.1, 0.8], ['estrela5', 5.2, 0.9], ['digita', 6.0, 0.5], ['enviar', 7.9, 0.8]] },
  { id: 'farol', d: 7.8, mus: ['nada', 0], sfx: [['vento_serra', 0, 0.5], ['moto_liga', 0.5, 0.8], ['clique_farol', 2.0, 0.7], ['clique_farol', 2.45, 0.7], ['diesel', 2.4, 0.35], ['clique_farol', 3.5, 0.5], ['clique_farol', 3.95, 0.5], ['caminhao_passa', 4.4, 0.7], ['cg_estrada', 4.9, 0.8]] },
  // 12 — MÃE (Rio, quinta-feira, 38 °C)
  { id: 'avioes', d: 4.2, mus: ['nada', 0], sfx: [['aviao', 0, 0.9], ['cura_som', 1.6, 0.5], ['cigarra', 0, 0.35]] },
  { id: 'mae', L: ['k11', 'r01'], pre: 2.3, gap: 0.8, post: 3.4, mus: ['tema', 1.0], sfx: [['cigarra', 0, 0.3], ['moto_para', 0.0, 0.7], ['passos_corre', 'k11-0.5', 0.7], ['passos_corre', 'r01-0.5', 0.5], ['abraca', 'r01+0.6', 0.8], ['frig_leve', 'r01+0.8', 0.5]] },
  { id: 'minhaavo', L: ['k12'], pre: 0.6, post: 2.2, mus: ['tema', 0.7], sfx: [['cigarra', 0, 0.2]] },
  { id: 'escala', L: ['b04', 'bo03', 'bo04', 'bo05'], pre: 1.0, gap: [0.45, 0.22, 2.05], post: 1.1, mus: ['tema', 0.45], sfx: [['presente4', 'bo04+0.2', 1.0], ['presente5', 'bo04+1.15', 1.0], ['passo_pesado', 'b04+0.25', 0.5]] },
  { id: 'jussara', L: ['ju01', 'b05'], pre: 1.9, gap: 0.8, post: 2.0, mus: ['tema', 0.5], sfx: [['porta_range', 0.8, 0.4], ['pinga', 1.3, 0.4]] },
  // 13 — COMENDO DIREITO (uma semana depois)
  { id: 'barraca', d: 4.0, mus: ['tapioca', 0.8], sfx: [['rua_viva', 0, 0.6], ['chapa', 1.4, 0.5]] },
  { id: 'queimada', L: ['k13', 't09'], pre: 1.6, gap: 0.6, post: 0.6, mus: ['tapioca', 0.6], sfx: [['rua_viva', 0, 0.4], ['chapa', 0, 0.7], ['queima', 0.4, 0.6]] },
  { id: 'certa', L: ['n02'], pre: 3.0, post: 0.8, mus: ['tapioca', 0.55], sfx: [['rua_viva', 0, 0.4], ['chapa', 0, 0.6], ['frig_leve', 1.4, 0.5], ['mastiga', 3.4, 0.4]] },
  { id: 'mas', L: ['n03'], pre: 1.3, post: 1.3, mus: ['tapioca', 0.6], sfx: [['rua_viva', 0, 0.5], ['risos', 0.2, 0.4]] },
  { id: 'pedido', d: 7.6, mus: ['tapioca_pausa', 0.5], sfx: [['notif', 0.8, 1.0], ['rua_viva', 0, 0.35], ['mastiga', 5.0, 0.6]] },
  { id: 'aceito', L: ['t10'], pre: 0.7, post: 0.7, mus: ['nada', 0], sfx: [['rua_viva', 0, 0.3], ['toque', 't10+0.1', 0.9]] },
  { id: 'vai', d: 5.4, mus: ['final8', 0.9], sfx: [['moto_liga', 0.1, 0.9], ['moto_so', 0.7, 0.8], ['rua_viva', 0, 0.4]] },
  // 14 — CRÉDITOS (desenhos de giz de cera da Bia)
  { id: 'creditos', d: 17.0, mus: ['final8', 1.0], sfx: [['giz', 0.2, 0.6], ['giz', 2.7, 0.5], ['giz', 5.2, 0.5], ['giz', 7.7, 0.5], ['giz', 10.2, 0.5], ['giz', 12.7, 0.6]] },
  { id: 'voltara', d: 3.8, mus: ['nada', 0], sfx: [['titulo', 0.5, 0.8], ['notif', 3.1, 0.5]] },
];

// ---------- calcula tempos absolutos ----------
export const SHOTS = []; export const LINES = [];
let t = 0;
for (const s of SEQ) {
  const sh = { ...s, t0: t, lines: [] };
  if (s.L) { let c = s.pre ?? 0.3; s.L.forEach((id, i) => { if (i) c += (Array.isArray(s.gap) ? s.gap[i - 1] : s.gap ?? 0.4); const ln = { id, t0: t + c, t1: t + c + DUR[id], txt: TXT[id], quem: QUEM[id], shot: s.id }; sh.lines.push(ln); LINES.push(ln); c += DUR[id]; }); sh.d = c + (s.post ?? 0.4); }
  sh.d = Math.round(sh.d * FPS) / FPS; sh.t1 = t + sh.d; t = sh.t1; SHOTS.push(sh);
}
export const TOTAL_S = t; export const TOTAL = Math.round(t * FPS);
export const shotAt = (tt) => { let lo = 0, hi = SHOTS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= tt + 1e-6) lo = m; else hi = m - 1; } return SHOTS[lo]; };
export const resolve = (at, sh) => { if (typeof at === 'number') return sh.t0 + at; const m = /^(\w+?)([+@-])([\d.]+)$/.exec(at); const v = +m[3];
  if (m[1] === 'fim') return sh.t1 - v; const ln = sh.lines.find((l) => l.id === m[1]); return m[2] === '+' ? ln.t1 + v : m[2] === '@' ? ln.t0 + v : ln.t0 - v; };
