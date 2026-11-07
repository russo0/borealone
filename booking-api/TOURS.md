# Bloquear e liberar datas dos tours

Abra o Terminal na pasta `booking-api` do repositório. Os comandos usam seu login da Cloudflare, o mesmo do deploy. Se o login tiver expirado, rode `npx wrangler login` e entre na sua conta.

Para bloquear uma data:

```sh
npm run tours -- bloquear 27.12.2026
```

Para liberar uma data:

```sh
npm run tours -- liberar 27.12.2026
```

Para ver as datas bloqueadas:

```sh
npm run tours -- listar
```

Troque a data pela desejada. São aceitos `27.12.2026`, `27/12/2026` e `2026-12-27`. Use uma data por comando. Repetir um bloqueio mantém apenas um registro; liberar uma data mantém os outros bloqueios.

O bloqueio vale para a data de saída de todos os tours, tanto de 3 quanto de 6 horas, em Överkalix e Kiruna. A casa tem um calendário independente.

Espere a confirmação do comando. A alteração fica salva na Cloudflare e passa a valer nas consultas seguintes, sem push e sem novo deploy. Se o calendário já estiver aberto, recarregue a página para ver a mudança. O envio do formulário sempre confere o bloqueio novamente.

Os visitantes veem apenas o dia indisponível. Não há painel público para alterar datas. O comando precisa do seu login da Cloudflare e as credenciais ficam fora do repositório.

As solicitações recebidas por e-mail ainda precisam da sua confirmação. Elas não bloqueiam o calendário sozinhas. Quando confirmar um tour, bloqueie a data com o comando acima.
