# Falas do Ep. 8 "Quarta-Feira de Cinzas" (final): texto + direção de emoção (ElevenLabs v4) -> falas.json
# Regra de economia: direção comprida nas falas que doem, curta nas outras. Vozes repetidas dos episódios anteriores.
import json, os, re
V = {
 'M': ('E8coQI8QJIMu5Hxt4hIx', 'MARI'), 'T': ('O4zHchxaTYyyLhoM3tNt', 'TONINHO'), 'B': ('29Pm0vQJJRoVfMCsUKB6', 'SGT. BALTAZAR'), 'K': ('HReOQZPV9tH5iTEnSbGo', 'KAÍQUE'),
 'N': ('urHXVUOxm0ZDI0ypEYDd', 'NARRADOR'), 'H': ('0ozreaQ0xnggCu2x9oFC', 'DRA. HELENA'), 'V': ('zhza6dIY7yb1xz5MKTvQ', 'COACH VALDO'), 'BR': ('bEYEuRWlSrSpweXZIhwF', 'BRUTUS'),
 'J': ('X3j2R63Qu4Gdv6dsU2hB', 'DR. KENJI'), 'JA': ('zoe2cQFqDDW4DteHDEWI', 'JAIRZÃO'), 'BI': ('HReOQZPV9tH5iTEnSbGo', 'BIA'),
 'C': ('l5wTjEH1vxiX3OmxRV3i', 'CIDA'),            # voz grave e madura, para não confundir com a da Mari no PX
 'DN': ('tafm7ExcoJRarAhYvRDv', 'DONA NEIDE'),     # a mesma voz da Irmã Socorro (Ep. 6)
 'L': ('rCJHoTYI3nJ37sk7rj7E', 'LÉO'), 'R': ('RB0OfMIo5EVBC2RGStYV', 'DONA ROSE'), 'JU': ('qyjMqFFepSvDstfU5WYK', 'CABO JUSSARA'), 'RE': ('NS7yU4WmAouJsg84X3Mg', 'REPÓRTER'),
 'BO': ('zoe2cQFqDDW4DteHDEWI', 'BOMBEIROS'), 'BO2': ('bEYEuRWlSrSpweXZIhwF', 'BOMBEIROS'),
}
L = [
 # 1. Quem dança com a vó
 ('v01', 'V', '[panting] Me dá isso, Brutus.'),
 ('br01', 'BR', '[hesitant] Os motoboys tão vindo, chefe. Não dá pra fugir com isso.'),
 ('v02', 'V', '[quiet, flat, cold] Então joga no bueiro.'),
 ('br02', 'BR', '[disbelief] …É a cura, chefe.'),
 ('v03', 'V', '[low, calm, chilling, no showmanship] Cura vende uma vez. Doença vende todo mês.'),
 ('k01', 'K', '[terrified but brave, voice shaking] Quem dança com a vó… dança no chão.'),
 ('br03', 'BR', '[soft, moved, deciding] Tenho uma filha da idade dele, chefe.'),
 ('br04', 'BR', '[gentle] Entrega aí, moleque.'),
 ('v04', 'V', '[shouting] Brutus! Tu tá DEMITIDO!'),
 ('br05', 'BR', '[relieved] Eu sei.'),
 ('ja01', 'JA', '[yelling] Pega ele!'),
 ('t01', 'T', '[weak, shouting] Deixa! A entrega primeiro!'),
 ('v05', 'V', '[smiling, menacing] Vocês têm a cura. Eu tenho a internet. Vamos ver quem chega antes.'),
 # 3. Viva
 ('j01', 'J', '[tense] Eu preciso de vinte gotas vivas.'),
 ('h01', 'H', '[holding breath] Tem vinte e uma.'),
 ('h02', 'H', '[whispers, bursting into tears of relief] …Viva.'),
 ('t02', 'T', '[tired, tender] Ainda não. Entrega só acaba quando chega em quem precisa.'),
 ('j02', 'J', '[excited] O biorreator multiplica. Três dias. Dois milhões de litros.'),
 ('t03', 'T', '[worried] E São Paulo aguenta três dias?'),
 ('h03', 'H', '[whispers, awe] Escuta.'),
 # 4. O museu
 ('n01', 'N', '[quiet wonder] Por três noites, São Paulo virou um museu de estátuas dançando.'),
 ('b01', 'B', '[grieving, hoarse] Isso aqui é da Bia.'),
 ('t04', 'T', '[choked up] Eu sei o endereço.'),
 # 5. O gelo do Tião
 ('j03', 'J', '[urgent] Passou de oito graus, ela morre em minutos. Os tanques têm frio. Os baús de vocês, não.'),
 ('ja02', 'JA', '[gruff] Não tem gelo em São Paulo, doutor. Acabou no domingo.'),
 ('c01', 'C', '[on radio, soft] Rainha… na escuta?'),
 ('t05', 'T', '[long pause, voice breaking] …A Rainha não tá na escuta. Aqui é o Rapidinho.'),
 ('c02', 'C', '[on radio, tender, holding tears] A gente sabe, filho. É que essa frequência é dela.'),
 ('c03', 'C', '[proud] Duas toneladas pro Carnaval de São Paulo. Atrasou… mas chegou.'),
 ('j04', 'J', '[calculating] Dois mil baús. Dá um quilo pra cada um.'),
 ('c04', 'C', '[warm, sad] A gente voltou pra buscar ele. E a Vó também. Ela deu de comer pra gente.'),
 ('t06', 'T', '[emotional] Quanto é o gelo?'),
 ('c05', 'C', '[smiling through tears] A Mari contou pra todo mundo no posto. Cinco estrelas no aplicativo.'),
 # 6. Veneno
 ('v06', 'V', '[showman, alarmed] Urgente! A cura do Butantan é VENENO! A única proteção é ZUMBI ZERO, hoje com cinquenta por cento de desconto!'),
 ('ja03', 'JA', '[friendly] Dona Neide? É a cura. Pro seu menino.'),
 ('dn01', 'DN', '[scared, screaming] Eu vi no celular! Isso aí é veneno! Sai da minha porta!'),
 ('ja04', 'JA', '[sighs, kind] Vou deixar aqui no gelo. A senhora que sabe.'),
 ('ja05', 'JA', '[defeated] Duas mil portas, doutora. Ninguém abriu. Ninguém.'),
 ('h04', 'H', '[bitter, exhausted] Eu passei a vida falando difícil. Ele passou a vida falando fácil. Adivinha quem eles escutam.'),
 ('k02', 'K', 'Então fala fácil.'),
 ('h05', 'H', '[small voice] Eu não sei.'),
 ('k03', 'K', '[kind] Eu sei. Faço isso desde os nove anos.'),
 ('k04', 'K', '[gentle] Olha pra lente. Fala como se fosse pra uma pessoa só.'),
 # 7. Abre a janela
 ('h06', 'H', '[nervous] Oi. Meu nome é Helena. Eu sou cientista.'),
 ('h07', 'H', '[sincere, intimate] Eu avisei sobre esse vírus quarenta e sete vezes. Ninguém me ouviu… porque eu falava difícil. Hoje eu vou falar fácil.'),
 ('h08', 'H', '[moved, tears] Um homem deu o gelo dele. Uma senhora segurou uma porta. Uma mãe segurou uma buzina. Nenhum deles me pediu Pix.'),
 ('h09', 'H', '[warm] A cura funciona. Eu vi mil pessoas voltarem. Ninguém precisa pagar nada. Ninguém precisa sair de casa.'),
 ('h10', 'H', '[tender, whisper] Só faz uma coisa. Abre a janela. A garoa leva a cura até você.'),
 ('l01', 'L', '[groggy, confused] Mãe…? Por que eu tô de astronauta?'),
 ('k05', 'K', '[MC, hyped] São Paulo… solta a marchinha!'),
 ('bo01', 'BO', '[shouting] BOMBEIRO APAGA ZUMBI!'),
 ('bo02', 'BO2', '[shouting] BOMBEIRO APAGA ZUMBI!'),
 # 8. Cabe todo mundo
 ('v07', 'V', '[desperate salesman] Última chance! ZUMBI ZERO! Pix aqui! Pix AQUI!'),
 ('v08', 'V', '[panicking] Clientes! Clientes VIP! Sou eu! O VALDO!'),
 ('k06', 'K', '[deadpan] Chat… isso aí é karma, né?'),
 ('v09', 'V', '[hysterical, in pain] Eu tô ótimo! Eu tô ÓTIMO!'),
 ('b02', 'B', '[quiet] Os tanques secaram. Só sobrou esse.'),
 ('k07', 'K', '[bitter, tearful] Ele vendeu farinha pra vó.'),
 ('b03', 'B', '[fatherly] Ninguém vai te obrigar, filho.'),
 ('k08', 'K', '[whispers, crying, forgiving] …Cabe todo mundo.'),
 ('v10', 'V', '[broken, hoarse, ashamed] …Por quê?'),
 ('k09', 'K', '[quiet, firm] Era farinha.'),
 ('t07', 'T', '[dry] Seu Valdomiro. Taxa de entrega: nove mil, novecentos e noventa e nove. Aceita Pix?'),
 ('br06', 'BR', '[satisfied] O resto da conta é com eles.'),
 # 9. Entrega concluída
 ('k10', 'K', '[MC, emotional] Essa aqui é pra vó mais braba do Brasil.'),
 ('re01', 'RE', 'Doutora, a senhora avisou.'),
 ('h11', 'H', '[smiling] Avisei. Mas quem entregou foi ele.'),
 # 10. Acordada
 ('bi01', 'BI', '[tired little girl, shy, hopeful] Moço… minha mãe mandou eu esperar acordada. Eu tô acordada desde domingo.'),
 ('t08', 'T', '[fighting tears, gentle] Entrega pra Beatriz. Da Rainha da Dutra.'),
 # 12. Mãe
 ('k11', 'K', '[screaming, sobbing with joy] MÃE!'),
 ('r01', 'R', '[dazed, then scolding] Kaíque? …Menino, eu não mandei você trancar a porta?'),
 ('k12', 'K', '[laughing and crying] Mãe… deixa eu te contar da minha avó.'),
 ('b04', 'B', '[roll call, voice trembling] Souza. Paiva. Rocha. Lima. Neves.'),
 ('bo03', 'BO', '[proud] Presente!'), ('bo04', 'BO2', '[proud] Presente!'), ('bo05', 'JU', '[proud] Presente!'),
 ('ju01', 'JU', '[teasing, moved] Demorou, sargento.'),
 ('b05', 'B', '[voice cracking] Eu disse que voltava. [holding back tears] Guarnição completa.'),
 # 13. Comendo direito
 ('k13', 'K', 'Goma, sal… O que que faltou?'),
 ('t09', 'T', '[smiling] Paciência.'),
 ('n02', 'N', '[warm] No Brasil, dizem que o ano só começa depois do Carnaval. Esse ano… ele quase não começou.'),
 ('n03', 'N', '[hopeful, soft] Mas começou.'),
 ('t10', 'T', '[content] …Pedido aceito.'),
]
PRONTAS = {'m10': ('MARI', 'Filha… a mamãe te ama do tamanho da Dutra. Quatrocentos e dois quilômetros. Ida… e volta.', 'ep07/vozes/m10.mp3'),   # o áudio do Ep. 7
           'b06': ('SGT. BALTAZAR', 'Bombeiro não vira zumbi…', 'ep06/vozes/b07.mp3')}                                                                       # o grito do Ep. 6 (só a primeira metade)
lim = lambda t: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip()
out = [[i, V[k][0], V[k][1], t, lim(t)] for i, k, t in L]
D = os.path.dirname(os.path.abspath(__file__)); json.dump(out, open(os.path.join(D, 'falas.json'), 'w'), ensure_ascii=False, indent=0); json.dump(PRONTAS, open(os.path.join(D, 'falas_prontas.json'), 'w'), ensure_ascii=False, indent=0)
print(len(out), 'falas', sum(len(r[3]) for r in out), 'caracteres (limpo', sum(len(r[4]) for r in out), ')')
