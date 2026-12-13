import { start } from '../studio/server.ts'

// A janela é dona deste processo. O fim do pipe também cobre o encerramento forçado do app.
process.stdin.on('end', () => process.exit(0)).resume()
const site = await start(0)
console.log(site.url + 'projetos')
