# Calendário da casa (Yellow Aurora House)

O calendário do site junta duas fontes:

- **Booking.com**: o Worker copia o calendário do Booking.com a cada hora (no minuto 17). Você não precisa fazer nada.
- **Reservas diretas**: você bloqueia as datas com um comando, depois que o hóspede paga.

As datas ocupadas aparecem riscadas no calendário do site, e o servidor recusa pedidos que passem por elas.

## Configuração (uma vez só)

1. **Criar as tabelas novas** (no Terminal, dentro da pasta `booking-api`):

   ```sh
   npx wrangler d1 execute borealone-tour-calendar --remote --file schema.sql --yes
   ```

   O arquivo usa `CREATE TABLE IF NOT EXISTS`, então pode rodar de novo sem apagar os bloqueios dos tours.

2. **Guardar o link do Booking.com como segredo** (ele não vai para o GitHub):
   - No Booking.com extranet, abra **Rates & Availability → Sync calendars**.
   - Clique em **Add calendar connection** e copie o link de exportação do Booking.com (termina em `.ics`).
   - No Terminal:

     ```sh
     npx wrangler secret put BOOKING_ICAL_URL
     ```

     Cole o link quando ele pedir.

3. **Publicar o Worker**:

   ```sh
   npm test
   npx wrangler deploy
   ```

4. **Mandar as suas reservas diretas para o Booking.com**: na mesma tela **Sync calendars**, importe este link:

   ```
   https://borealone.com/api/house-calendar.ics
   ```

   Dê o nome "borealone.com". A partir daí, o Booking.com fecha sozinho as noites que você bloquear aqui.

## No dia a dia

Depois que o hóspede de uma reserva direta pagar, bloqueie as datas. Use a data de chegada e a de saída, como numa reserva:

```sh
npm run casa -- bloquear 20.01.2027 25.01.2027
```

Isso bloqueia as noites de 20 a 24 de janeiro. O dia 25 continua livre para outra chegada.

Para uma noite só, basta uma data:

```sh
npm run casa -- bloquear 20.01.2027
```

Para liberar (por exemplo, um cancelamento):

```sh
npm run casa -- liberar 20.01.2027 25.01.2027
```

Para ver tudo o que está bloqueado e quando foi a última sincronização com o Booking.com:

```sh
npm run casa -- listar
```

`liberar` só remove os seus bloqueios. As reservas do Booking.com só saem quando forem canceladas lá.

## Bom saber

- O iCal não é instantâneo: o Booking.com e o site se atualizam em intervalos de mais ou menos uma hora. Antes de confirmar um pedido direto, dê uma olhada no extranet.
- Se o download do Booking.com falhar, o site mantém o último calendário que funcionou. Ele nunca fica vazio por causa de uma falha.
- Se o banco de dados estiver fora do ar, o formulário da casa continua funcionando, e o e-mail avisa que as datas não puderam ser conferidas.
- O calendário dos tours é separado. `npm run tours` continua igual.
