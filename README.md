# Teste de performance com k6

Projeto de testes para a API E-commerce Performance Lab. A API deve estar em execução antes de iniciar os testes. Por padrão, os scripts usam `http://localhost:3000`.

## Executar os testes

Execute cada cenário separadamente, a partir da raiz do projeto:

```powershell
k6 run tests/statusDosPedidos.js
k6 run tests/registrarUsuario.js
k6 run tests/buscaDeProdutosCargaAberta.js
k6 run tests/buscaDeProdutosBonus.js
```

Para apontar os testes para outra instância da API:

```powershell
$env:BASE_URL = 'http://localhost:3000'
k6 run tests/statusDosPedidos.js
```

`BASE_URL` é definida em [`helpers/config.js`](./helpers/config.js) e compartilhada pelos helpers de requisição.

## Conceitos do requisito

| Conceito | Onde é aplicado |
|---|---|
| **Ramp-up e ramp-down (`stages`)** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) usa `ramping-vus`: inicia em 0 VUs, sobe para 10, depois para 20 e reduz a 0. [`buscaDeProdutosCargaAberta.js`](./tests/buscaDeProdutosCargaAberta.js) também varia a taxa de chegada em estágios. |
| **Think time (`sleep`)** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) usa `sleep(1)` após cada consulta de pedidos. |
| **Checks** | Os cenários verificam os status esperados: 200 nas consultas e 201 no cadastro. Veja [`statusDosPedidos.js`](./tests/statusDosPedidos.js), [`registrarUsuario.js`](./tests/registrarUsuario.js), [`buscaDeProdutosCargaAberta.js`](./tests/buscaDeProdutosCargaAberta.js) e [`buscaDeProdutosBonus.js`](./tests/buscaDeProdutosBonus.js). |
| **Thresholds** | Os testes de pedidos e de busca verificam p95 abaixo de 400 ms, taxa de erros abaixo de 1% e aprovação de mais de 99% dos checks. |
| **Geração de dados únicos para cadastro** | [`registrarUsuario.js`](./tests/registrarUsuario.js) combina timestamp, `__VU` e `__ITER` para gerar um nome e e-mail diferentes em cada iteração. |
| **Reaproveitamento de dados de outra request** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) reutiliza o token retornado pelo login; [`helpers/requests/orders.js`](./helpers/requests/orders.js) o envia como Bearer token. |
| **Variáveis de ambiente** | [`helpers/config.js`](./helpers/config.js) lê `BASE_URL` de `__ENV` e usa `http://localhost:3000` como padrão. |
| **Dados externos com `SharedArray`** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) lê [`orderStatus.json`](./fixtures/orderStatus.json). Os testes de produto leem [`productSearch.json`](./fixtures/productSearch.json). |
| **Função `setup`** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) executa o login uma vez antes do cenário e fornece o token às iterações. |
| **Métricas customizadas** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js), [`buscaDeProdutosCargaAberta.js`](./tests/buscaDeProdutosCargaAberta.js) e [`buscaDeProdutosBonus.js`](./tests/buscaDeProdutosBonus.js) usam `Trend` para tempo de resposta e `Rate` para proporção de erros. |
| **Modelo fechado** | [`statusDosPedidos.js`](./tests/statusDosPedidos.js) usa `ramping-vus`, baseado na quantidade de VUs. [`registrarUsuario.js`](./tests/registrarUsuario.js) também usa VUs e iterações. |
| **Modelo aberto** | [`buscaDeProdutosCargaAberta.js`](./tests/buscaDeProdutosCargaAberta.js) usa `ramping-arrival-rate`; [`buscaDeProdutosBonus.js`](./tests/buscaDeProdutosBonus.js) usa `constant-arrival-rate`. Ambos programam a taxa de início das iterações. |
| **Modularização** | Os scripts chamam helpers separados em [`helpers/requests/`](./helpers/requests/), com configuração compartilhada em [`config.js`](./helpers/config.js). [`queryString.js`](./helpers/requests/queryString.js) monta os parâmetros das consultas. |

### Métricas e critérios

O SLO adotado é p95 de latência abaixo de 400 ms. Nos testes de consulta, também se espera menos de 1% de respostas com status 400 ou superior e mais de 99% dos checks aprovados. Se um threshold for violado, o k6 marca a execução como reprovada; isso indica que o critério não foi atendido, não que o script deixou de executar.

## Resultado dos endpoints do bônus

Resultados da execução local de 2026-12-03, com taxa de chegada configurada em até 65 iterações por segundo:

- `GET /products`: p95 de **814,37 ms**, acima do SLO de 400 ms.
- `GET /search/products`: p95 de **2,01 s**, acima do SLO de 400 ms.

Os resultados podem variar conforme a máquina e a carga concorrente. Os dois scripts mantêm thresholds de 400 ms para registrar a violação.

## Resultados da última execução

Cada cenário foi executado separadamente; os relatórios HTML abaixo foram gerados nessa execução:

| Cenário | Resultado | Relatório |
|---|---|---|
| `statusDosPedidos.js` | 217/217 checks aprovados; p95 de 65,25 ms; thresholds atendidos. | [HTML](./reports/statusDosPedidos-20261203-212444.html) |
| `buscaDeProdutosCargaAberta.js` | 1.149/1.149 checks aprovados; p95 de 814,37 ms; threshold de latência violado. | [HTML](./reports/buscaDeProdutosCargaAberta-20261203-212444.html) |
| `buscaDeProdutosBonus.js` | 975/975 checks aprovados; p95 de 2,01 s; threshold de latência violado. | [HTML](./reports/buscaDeProdutosBonus-20261203-212444.html) |
| `registrarUsuario.js` | 249/1.000 cadastros aprovados; 751 requisições falharam; p95 de 6,76 s. | [HTML](./reports/registrarUsuario-20261203-212444.html) |

O teste de cadastro não possui threshold configurado; por isso, o processo do k6 terminou com código 0 apesar dos checks reprovados. Os testes de carga aberta terminaram com código 99 porque os thresholds de latência foram violados.

## Relatórios HTML

O k6 pode exportar um relatório HTML por execução:

```powershell
New-Item -ItemType Directory -Force reports | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$env:K6_WEB_DASHBOARD = 'true'
$env:K6_WEB_DASHBOARD_PERIOD = '1s'
$env:K6_WEB_DASHBOARD_EXPORT = "reports\orders-$stamp.html"
k6 run tests/statusDosPedidos.js
```

Altere o nome do arquivo e o caminho do teste para gerar relatórios dos outros cenários. O relatório é gerado mesmo quando um threshold é violado.

## Observação sobre o teste de cadastro

[`registrarUsuario.js`](./tests/registrarUsuario.js) está configurado com 500 VUs e 1.000 iterações totais; cada iteração tenta cadastrar um usuário. Nesta execução, 249 cadastros tiveram sucesso e permanecem na memória da API até ela ser reiniciada. Em execuções futuras, a quantidade de usuários criados pode variar.
