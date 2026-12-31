# Radar Pro Driver

Aplicativo Android em React Native com Expo SDK 54.

## O que já existe no protótipo

- Tela inicial e identidade visual em grafite com verde neon.
- Cadastro demonstrativo e acesso demonstrativo.
- Dois perfis profissionais: Motoboy e Motorista de carro.
- Perfil editável, com dados básicos salvos localmente no aparelho.
- Painel com oportunidades ilustrativas separadas por perfil.
- Consulta de localização em primeiro plano, mediante permissão do usuário.
- Consulta de condições atuais e previsão de três dias pelo serviço Open-Meteo.
- Atalho para abrir a posição atual no Google Maps.
- Telas de perfil e histórico demonstrativo.

## Limitações atuais — ainda não é lançamento de produção

- Cadastro e login ainda não são autenticados por servidor. Não use uma senha real ou reutilizada nesta demonstração.
- Os dados de perfil ficam apenas no aparelho; não são sincronizados nem recuperáveis em outro dispositivo.
- As oportunidades são exemplos fixos, não serviços reais publicados por clientes.
- O histórico ainda não registra serviços reais.
- Não há pagamentos, chat, notificações de trabalho nem navegação curva a curva.
- O GPS é consultado quando o usuário toca no botão; não existe rastreamento contínuo em segundo plano.
- O ícone e a arte final da marca ainda precisam ser integrados aos recursos Android.

## Construção do APK

O projeto usa Expo Application Services (EAS). O workflow do GitHub Actions chama o perfil `preview` definido em `eas.json` e solicita um APK Android.

1. Abra a aba Actions deste repositório.
2. Selecione o workflow **Construir Radar Pro Driver**.
3. Toque em **Run workflow**.
4. Quando a execução do EAS terminar, baixe o APK na página de builds do Expo.

## Próximas etapas antes de publicar

1. Integrar ícone e arte da marca.
2. Implementar backend seguro para contas, perfis e oportunidades.
3. Criar publicação e candidatura a serviços, com regras de segurança e prevenção a fraude.
4. Implementar histórico persistente no servidor.
5. Preparar política de privacidade, termos, suporte e exclusão de conta.
6. Testar em aparelhos Android reais, incluindo permissões, teclado, conectividade e falhas de rede.
7. Revisar custos e termos dos serviços externos antes de operação comercial.

## Serviços externos

- **Open-Meteo** fornece os dados meteorológicos. Consulte os termos e as condições de uso comercial antes de lançar o aplicativo.
- **Google Maps** é aberto por link; o aplicativo não implementa navegação própria.
