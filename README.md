# Meu plano de treino

App estático (HTML, CSS e JS puros, sem build). Abra `index.html` com um servidor local: `npx serve .`

- `data.js`: exercícios (`E`), treinos (`W`), agenda e lista de evitar. Mude o plano aqui.
- `store.js`: persistência. No claude.ai usa `claude.use('db')`; fora dele, `localStorage`. Para virar app próprio, troque só este arquivo.
- `copia.js`: cópia de segurança (gera o arquivo e valida o que é restaurado). Campo novo no documento do dia? Inclua-o também aqui, senão ele se perde ao restaurar.
- `nuvem.js`: conta e sincronização com o Supabase (URL e chave pública no topo). O banco é criado por `configurar.sql`, na pasta `supabase` ao lado do app.
- `alerta.js`: aviso de fim do descanso.
- `sw.js`, `manifest.webmanifest`, `icons/`: instalação e uso offline.
- `app.js`: regras (faixas, sugestão de carga, semana do programa), telas e eventos.
- `app.css`: tokens de cor em `:root`, claro e escuro.
- `img/`: `<id>-1.webp` (início) e `<id>-2.webp` (fim). Fotos do Free Exercise DB (Unlicense), tonalizadas.

## Documento do dia (`day-AAAA-MM-DD`)
`{d, w:{key, curto, ini, fim, min, depois, done, esf, mais:[slot], bike, dor, alerta, nota, ex:{slot:{id, sets:[{kg, r, ok}]}}}, s:{in, out}, h:{hábito:true, pausas:n}, passos, peso, dorAc}`

`min` é a duração informada à mão, em minutos, e vale mais que `ini`/`fim`. `depois` marca treino registrado fora da hora: sem cronômetro nem descanso. `mais` lista os lugares extras (`x1`, `x2`…) dos exercícios adicionados no dia, com os dados em `ex`. `esf` é o esforço, de 1 a 4. Exercícios criados ficam em `cfg.meus` (`meu_…: {n, g}`) e o descanso escolhido para cada exercício, em segundos, em `cfg.pausas` (`{id: s}`).

## Instalar no celular
A instalação e o offline exigem HTTPS (ou `localhost` no computador). Publique a pasta em uma hospedagem estática (GitHub Pages, Netlify, Cloudflare Pages) e abra o endereço no celular.
- iPhone: Safari → Compartilhar → Adicionar à Tela de Início.
- Android: Chrome → menu → Instalar app.

**Ao mudar qualquer arquivo** (inclusive `data.js`), suba `VERSAO` em `sw.js`. A versão nova se instala em segundo plano e o app mostra “Nova versão disponível”; sem tocar no aviso, ela entra na próxima abertura. As fotos ficam no cache `FOTOS` e não são baixadas de novo: ao trocar uma foto mantendo o nome, suba também `FOTOS`.

## Aviso de fim do descanso
Cada descanso toca um áudio quase mudo com três bipes no fim, porque áudio continua com a tela bloqueada e cronômetro não. Se a permissão for dada, aparece também uma notificação (quando o sistema mantém o app ativo).
- Pode pausar música de outro app. Dá para desligar em Perfil → Preferências; aí o aviso só funciona com a tela ligada.
- Se o sistema encerrar o app, não há aviso. Para garantia total seria preciso Web Push, com um servidor.

## Seus registros
Ficam no `localStorage` do aparelho, no mesmo formato. A configuração (`cfg`) ganhou três campos opcionais: `nome`, `meus` e `pausas`. O tema escolhido fica em `plano-treino-tema`. Registros feitos no claude.ai não vêm junto.

Com a conta ligada, cada dia (e o `config`) é uma linha de `treino_docs`. O app salva primeiro no aparelho e envia depois. Se dois aparelhos mudam o mesmo dia, os campos são juntados; no mesmo campo, vale a edição mais recente. A última versão combinada com o servidor fica em `plano-treino-nuvem`.

Em Perfil → Cópia de segurança dá para enviar ou baixar um arquivo com tudo e restaurar em qualquer aparelho. Ao restaurar, os dias da cópia substituem os de mesma data e os demais ficam.

## Próximos passos sugeridos
1. Passos e sono vindos do celular. 2. Vídeos curtos no lugar dos pares de fotos.
