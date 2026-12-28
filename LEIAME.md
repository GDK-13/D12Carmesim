# Colocar no ar (uma vez só)

1. Em console.firebase.google.com, crie um projeto (plano gratuito Spark).
2. Authentication > Começar > ative **Google**.
3. Firestore Database > Criar (modo produção). Na aba **Regras**, cole o texto abaixo, troque os dois e-mails (em minúsculas) e publique:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /site/{doc} {
      allow read, write: if request.auth != null
        && request.auth.token.email_verified
        && request.auth.token.email in ['voce@gmail.com', 'amigo@gmail.com'];
    }
  }
}
```

4. Configurações do projeto > Seus apps > Web (</>). Copie os valores para o `config.js`.
5. No GitHub, crie um repositório, envie `index.html`, `sync.js`, `qol.js` e `config.js`, e ative Settings > Pages (branch main).
6. No Firebase: Authentication > Configurações > Domínios autorizados > adicione `SEUUSUARIO.github.io`.

Seu amigo só abre o link e clica em "Entrar com Google".

Já editou o arquivo antigo? Nele, Ajustes > Exportar tudo; no site novo, Ajustes > Importar.
