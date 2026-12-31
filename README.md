# Radar Pro Driver

Aplicativo Android em React Native com Expo SDK 54.

## O que já existe no protótipo

- Tela inicial e identidade visual em grafite com verde neon.
- Cadastro e login com telefone e senha sem SMS: o app converte o telefone em um identificador interno de e-mail, usado apenas pelo Supabase Auth; não é uma caixa de e-mail real.
- Para esse modo funcionar, o provedor Email deve permanecer habilitado no Supabase e a opção **Confirm email** deve ficar desativada. O provedor Phone pode permanecer desativado; não configure Twilio.
- Como não há verificação por SMS, o app não comprova que o telefone pertence à pessoa que está se cadastrando. Isso é adequado apenas para testes iniciais; antes de uso público, é necessário adotar verificação de identidade/telefone e fluxo seguro de recuperação de conta.
- Dois perfis profissionais: Motoboy e Motorista de carro.
- Perfil editável, salvo no Supabase e mantido localmente para facilitar a abertura do app.
- Painel consulta oportunidades abertas reais no Supabase, filtradas por perfil profissional.
- Candidatura a oportunidades com validação de usuário, perfil e proteção contra candidatura duplicada.
- Histórico de candidaturas sincronizado com o Supabase.
- Consulta de localização em primeiro plano, mediante permissão do usuário.
- Consulta de condições atuais e previsão de três dias pelo serviço Open-Meteo.
- Atalho para abrir a posição atual no Google Maps.
- Telas de perfil e histórico demonstrativo.

## Limitações atuais — ainda não é lançamento de produção

- O cadastro e o login sem SMS ainda precisam ser testados em um aparelho real; a opção **Confirm email** deve estar desativada no Supabase.
- O app restaura a sessão salva do Supabase ao abrir; recuperação de senha não está disponível porque os identificadores internos não recebem e-mails.
- Ainda não existe uma tela para clientes/publicadores criarem e administrarem oportunidades; o painel já consulta oportunidades abertas cadastradas no banco.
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
2. Concluir os testes do backend de contas e perfis; implementar publicação e busca real de oportunidades.
3. Criar publicação e candidatura a serviços, com regras de segurança e prevenção a fraude.
4. Implementar histórico persistente no servidor.
5. Preparar política de privacidade, termos, suporte e exclusão de conta.
6. Testar em aparelhos Android reais, incluindo permissões, teclado, conectividade e falhas de rede.
7. Revisar custos e termos dos serviços externos antes de operação comercial.

## Serviços externos

- **Open-Meteo** fornece os dados meteorológicos. Consulte os termos e as condições de uso comercial antes de lançar o aplicativo.
- **Google Maps** é aberto por link; o aplicativo não implementa navegação própria.
