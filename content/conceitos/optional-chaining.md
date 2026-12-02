# Optional Chaining

*Optional chaining* (`?.`) lê uma propriedade só quando o valor à esquerda não é `null` nem `undefined`. Se for um dos dois, a expressão resulta em `undefined` e não lança `TypeError`.

## No render

Um campo que faz `valor.name` quebra o render quando `valor` é `null`. A mensagem é `Cannot read properties of null (reading 'name')`. Com acesso opcional, a mesma leitura vira `undefined`. Um fallback, como texto vazio, deixa o campo em branco e o React conclui o render.

Sem um [[error-boundary]], essa exceção desmonta a árvore e a tela fica branca.

## O que o operador não resolve

Ele evita a exceção na leitura. Não decide o que o estado deve guardar. Se a seleção começa como objeto vazio, limpar a seleção deve voltar a esse objeto vazio. Gravar `null` no lugar faz qualquer outra leitura sem guarda cair no mesmo `TypeError`.
