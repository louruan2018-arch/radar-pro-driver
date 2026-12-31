# Radar Pro Driver — Android MVP 0.1.0

Protótipo Android nativo em Kotlin + Jetpack Compose.

## Escopo desta versão
- Interface escura com identidade verde.
- Navegação: Início, Calculadora, Veículo e Resumo.
- Calculadora de rentabilidade com estimativa de combustível, lucro/km e lucro/hora.
- Seleção de 99, iFood, Uber e outra plataforma.
- Seleção de moto ou carro.
- Aviso explícito de que não há integração automática com plataformas nesta versão.

## Abrir e executar
1. Instale o Android Studio (versão compatível com Android Gradle Plugin 8.7.3).
2. Abra a pasta `RadarProDriver` no Android Studio.
3. Aguarde a sincronização do Gradle.
4. Instale o Android SDK 35 quando solicitado.
5. Execute em um emulador ou aparelho Android com depuração USB ativada.

## Observações importantes
- Este projeto é um ponto de partida de desenvolvimento, não um APK pronto.
- Não contém login, backend, sincronização, histórico persistente ou integração com 99/Uber/iFood.
- Não solicita credenciais de plataformas de terceiros e não automatiza aceitação/recusa de corridas.
- A estimativa de lucro desconta apenas combustível. Deve-se considerar manutenção, pneus, depreciação, impostos, taxas e deslocamentos extras.
- Antes de lançamento público, implementar persistência, privacidade, testes, acessibilidade e revisão de políticas das plataformas.
