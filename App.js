
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

const verde = '#39F500';

function Botao({ titulo, acao, destaque }) {
  return (
    <TouchableOpacity
      style={[styles.botao, destaque && styles.botaoVerde]}
      onPress={acao}
      activeOpacity={0.8}
    >
      <Text style={[styles.botaoTexto, destaque && styles.textoPreto]}>
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

function Campo({ titulo, valor, mudar, dica, teclado }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.label}>{titulo}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={mudar}
        placeholder={dica}
        placeholderTextColor="#777"
        keyboardType={teclado || 'default'}
        autoCorrect={false}
        blurOnSubmit={false}
        returnKeyType="next"
      />
    </View>
  );
}

function Cabecalho() {
  return (
    <View style={styles.cabecalho}>
      <Text style={styles.logo}>
        RADAR <Text style={{ color: verde }}>PRO</Text>
      </Text>
      <Text style={styles.subLogo}>DRIVER</Text>
    </View>
  );
}

function Inicio({ setTela }) {
  return (
    <View>
      <Cabecalho />
      <View style={styles.hero}>
        <Text style={styles.selo}>MOBILIDADE INTELIGENTE</Text>
        <Text style={styles.titulo}>
          Sua próxima oportunidade começa aqui.
        </Text>
        <Text style={styles.descricao}>
          Uma plataforma para conectar profissionais de transporte e entregas.
        </Text>
        <Botao titulo="CRIAR MINHA CONTA" destaque
          acao={() => setTela('cadastro')} />
        <Botao titulo="JÁ TENHO CADASTRO"
          acao={() => setTela('login')} />
      </View>

      <Text style={styles.secao}>FEITO PARA QUEM ESTÁ NA RUA</Text>

      <View style={styles.card}>
        <Text style={styles.icone}>🏍️</Text>
        <Text style={styles.cardTitulo}>Motoboys</Text>
        <Text style={styles.descricao}>Oportunidades de entregas.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.icone}>🚘</Text>
        <Text style={styles.cardTitulo}>Motoristas</Text>
        <Text style={styles.descricao}>Oportunidades de transporte.</Text>
      </View>
    </View>
  );
}

function Cadastro({ tipo, setTipo, nome, setNome, telefone,
  setTelefone, cidade, setCidade, veiculo, setVeiculo,
  placa, setPlaca, cadastrar, setTela }) {
  return (
    <View>
      <Cabecalho />
      <Text style={styles.titulo}>Criar cadastro</Text>
      <Text style={styles.descricao}>Faça parte do Radar Pro Driver.</Text>

      <Text style={styles.label}>Tipo de profissional</Text>
      <View style={styles.linha}>
        <View style={styles.flex}>
          <Botao titulo="MOTOBOY" destaque={tipo === 'Motoboy'}
            acao={() => setTipo('Motoboy')} />
        </View>
        <View style={styles.flex}>
          <Botao titulo="MOTORISTA" destaque={tipo === 'Motorista'}
            acao={() => setTipo('Motorista')} />
        </View>
      </View>

      <Campo titulo="Nome completo" valor={nome} mudar={setNome}
        dica="Digite seu nome" />
      <Campo titulo="Telefone / WhatsApp" valor={telefone}
        mudar={setTelefone} dica="(73) 99999-9999" teclado="phone-pad" />
      <Campo titulo="Cidade" valor={cidade} mudar={setCidade}
        dica="Sua cidade" />
      <Campo titulo="Veículo" valor={veiculo} mudar={setVeiculo}
        dica="Ex.: Honda CG ou carro" />
      <Campo titulo="Placa" valor={placa} mudar={setPlaca}
        dica="Placa do veículo" />

      <Botao titulo="FINALIZAR CADASTRO" destaque acao={cadastrar} />
      <Botao titulo="VOLTAR" acao={() => setTela('inicio')} />
    </View>
  );
}

function Login({ telefone, setTelefone, entrar, setTela }) {
  return (
    <View>
      <Cabecalho />
      <Text style={styles.titulo}>Bem-vindo de volta!</Text>
      <Text style={styles.descricao}>Acesse sua área de profissional.</Text>
      <Campo titulo="Telefone" valor={telefone} mudar={setTelefone}
        dica="Seu telefone" teclado="phone-pad" />
      <Botao titulo="ENTRAR" destaque acao={entrar} />
      <Botao titulo="VOLTAR" acao={() => setTela('inicio')} />
    </View>
  );
}

function Painel({ usuario, setTela }) {
  return (
    <View>
      <Cabecalho />
      <Text style={styles.selo}>ÁREA DO PROFISSIONAL</Text>
      <Text style={styles.titulo}>Olá, {usuario || 'Motorista'}!</Text>
      <Text style={styles.descricao}>
        Seu painel de oportunidades está aqui.
      </Text>

      <View style={styles.status}>
        <Text style={styles.statusTexto}>● CONTA EM DEMONSTRAÇÃO</Text>
      </View>

      <Text style={styles.secao}>OPORTUNIDADES</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>🏍️ Entrega demonstrativa</Text>
        <Text style={styles.descricao}>Porto Seguro - Centro</Text>
        <Text style={styles.descricao}>Exemplo de oportunidade de entrega.</Text>
        <Text style={styles.aviso}>DADOS ILUSTRATIVOS</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>🚘 Corrida demonstrativa</Text>
        <Text style={styles.descricao}>Porto Seguro - região central</Text>
        <Text style={styles.descricao}>Exemplo de oportunidade de transporte.</Text>
        <Text style={styles.aviso}>DADOS ILUSTRATIVOS</Text>
      </View>

      <Botao titulo="MEU CADASTRO" acao={() => setTela('cadastro')} />
      <Botao titulo="SAIR" acao={() => setTela('inicio')} />
    </View>
  );
}

export default function App() {
  const [tela, setTela] = useState('inicio');
  const [tipo, setTipo] = useState('Motoboy');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cidade, setCidade] = useState('Porto Seguro');
  const [veiculo, setVeiculo] = useState('');
  const [placa, setPlaca] = useState('');
  const [usuario, setUsuario] = useState('');

  function cadastrar() {
    if (!nome.trim() || !telefone.trim() || !veiculo.trim()) {
      Alert.alert('Atenção', 'Preencha nome, telefone e veículo.');
      return;
    }

    setUsuario(nome);
    Alert.alert(
      'Cadastro recebido!',
      'Seu cadastro está preenchido. A próxima etapa será conectar o sistema de contas.',
      [{ text: 'Continuar', onPress: () => setTela('painel') }]
    );
  }

  function entrar() {
    if (!telefone.trim()) {
      Alert.alert('Atenção', 'Informe seu telefone.');
      return;
    }

    setUsuario('Motorista');
    Alert.alert(
      'Modo demonstração',
      'O sistema de autenticação será conectado na próxima etapa.',
      [{ text: 'Continuar', onPress: () => setTela('painel') }]
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#080D14" barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
        >
          {tela === 'inicio' && <Inicio setTela={setTela} />}

          {tela === 'cadastro' && (
            <Cadastro
              tipo={tipo}
              setTipo={setTipo}
              nome={nome}
              setNome={setNome}
              telefone={telefone}
              setTelefone={setTelefone}
              cidade={cidade}
              setCidade={setCidade}
              veiculo={veiculo}
              setVeiculo={setVeiculo}
              placa={placa}
              setPlaca={setPlaca}
              cadastrar={cadastrar}
              setTela={setTela}
            />
          )}

          {tela === 'login' && (
            <Login
              telefone={telefone}
              setTelefone={setTelefone}
              entrar={entrar}
              setTela={setTela}
            />
          )}

          {tela === 'painel' && (
            <Painel usuario={usuario} setTela={setTela} />
          )}

          <Text style={styles.rodape}>
            RADAR PRO DRIVER • PORTO SEGURO - BA
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  container: {
    flex: 1,
    backgroundColor: '#080D14'
  },
  conteudo: {
    padding: 22,
    paddingBottom: 40,
    flexGrow: 1
  },
  cabecalho: {
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 35
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2
  },
  subLogo: {
    color: '#39F500',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 8
  },
  hero: {
    backgroundColor: '#111C29',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#263849'
  },
  selo: {
    color: '#39F500',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    marginBottom: 12
  },
  descricao: {
    color: '#B7C1CD',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 15
  },
  botao: {
    backgroundColor: '#172332',
    borderRadius: 11,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#34475B'
  },
  botaoVerde: {
    backgroundColor: '#39F500',
    borderColor: '#39F500'
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14
  },
  textoPreto: {
    color: '#071006'
  },
  secao: {
    color: '#39F500',
    fontWeight: '900',
    fontSize: 16,
    marginTop: 30,
    marginBottom: 12
  },
  card: {
    backgroundColor: '#111C29',
    borderRadius: 15,
    padding: 18,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#263849'
  },
  cardTitulo: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8
  },
  icone: {
    fontSize: 30,
    marginBottom: 8
  },
  campo: {
    marginTop: 15
  },
  label: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#111C29',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: '#34475B',
    fontSize: 16
  },
  linha: {
    flexDirection: 'row',
    gap: 8
  },
  status: {
    backgroundColor: '#25351E',
    borderRadius: 10,
    padding: 14,
    marginVertical: 15
  },
  statusTexto: {
    color: '#39F500',
    fontWeight: '900',
    fontSize: 12
  },
  aviso: {
    color: '#FFC928',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 8
  },
  rodape: {
    color: '#657487',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 35,
    letterSpacing: 1
  }
});
