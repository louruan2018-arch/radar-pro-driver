
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StatusBar, StyleSheet, Alert, KeyboardAvoidingView,
  Platform, Keyboard
} from 'react-native';

const VERDE = '#39F500';

function Botao({ titulo, acao, destaque, pequeno }) {
  return (
    <TouchableOpacity
      style={[
        styles.botao,
        destaque && styles.botaoVerde,
        pequeno && styles.botaoPequeno
      ]}
      onPress={acao}
      activeOpacity={0.8}
    >
      <Text style={[styles.botaoTexto, destaque && styles.textoPreto]}>
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

function Campo({ titulo, valor, mudar, dica, teclado, referencia, proximo }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.label}>{titulo}</Text>
      <TextInput
        ref={referencia}
        style={styles.input}
        value={valor}
        onChangeText={mudar}
        placeholder={dica}
        placeholderTextColor="#778392"
        keyboardType={teclado || 'default'}
        autoCorrect={false}
        blurOnSubmit={false}
        returnKeyType={proximo ? 'next' : 'done'}
        onSubmitEditing={() => proximo?.current?.focus()}
      />
    </View>
  );
}

function Cabecalho({ voltar }) {
  return (
    <View style={styles.cabecalho}>
      {voltar && (
        <TouchableOpacity onPress={voltar} style={styles.voltar}>
          <Text style={styles.voltarTexto}>‹ VOLTAR</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.logo}>RADAR <Text style={{color: VERDE}}>PRO</Text></Text>
      <Text style={styles.subLogo}>DRIVER</Text>
    </View>
  );
}

function Titulo({ texto, descricao }) {
  return (
    <View style={{marginBottom: 18}}>
      <Text style={styles.titulo}>{texto}</Text>
      {!!descricao && <Text style={styles.descricao}>{descricao}</Text>}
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
  const [filtro, setFiltro] = useState('Todas');

  const telefoneRef = useRef(null);
  const cidadeRef = useRef(null);
  const veiculoRef = useRef(null);
  const placaRef = useRef(null);

  function cadastrar() {
    Keyboard.dismiss();

    if (!nome.trim() || !telefone.trim() || !veiculo.trim()) {
      Alert.alert('Atenção', 'Preencha nome, telefone e veículo.');
      return;
    }

    if (telefone.replace(/\D/g, '').length < 10) {
      Alert.alert('Telefone inválido', 'Confira o número informado.');
      return;
    }

    setUsuario(nome.trim());
    Alert.alert(
      'Cadastro preenchido!',
      'Seu perfil está pronto para demonstração. O cadastro ainda não é enviado para um servidor.',
      [{text: 'Abrir painel', onPress: () => setTela('painel')}]
    );
  }

  function entrar() {
    Keyboard.dismiss();

    if (telefone.replace(/\D/g, '').length < 10) {
      Alert.alert('Atenção', 'Informe um telefone válido.');
      return;
    }

    setUsuario(nome.trim() || 'Profissional');
    Alert.alert(
      'Modo demonstração',
      'O acesso real será conectado em uma próxima etapa.',
      [{text: 'Continuar', onPress: () => setTela('painel')}]
    );
  }

  function sair() {
    Alert.alert('Sair da conta', 'Deseja voltar à tela inicial?', [
      {text: 'Cancelar', style: 'cancel'},
      {text: 'Sair', onPress: () => setTela('inicio')}
    ]);
  }

  function Inicio() {
    return (
      <View>
        <Cabecalho />
        <View style={styles.hero}>
          <Text style={styles.selo}>MOBILIDADE INTELIGENTE</Text>
          <Text style={styles.tituloGrande}>
            Sua próxima oportunidade começa aqui.
          </Text>
          <Text style={styles.descricao}>
            Uma plataforma criada para profissionais de transporte e entregas.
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

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>📍 Nossa região inicial</Text>
          <Text style={styles.descricao}>Porto Seguro e região - Bahia.</Text>
        </View>
      </View>
    );
  }

  function Cadastro() {
    return (
      <View>
        <Cabecalho voltar={() => setTela('inicio')} />
        <Titulo texto="Criar cadastro"
          descricao="Preencha seus dados profissionais." />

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
          dica="Digite seu nome" referencia={undefined}
          proximo={telefoneRef} />
        <Campo titulo="Telefone / WhatsApp" valor={telefone}
          mudar={setTelefone} dica="(73) 99999-9999"
          teclado="phone-pad" referencia={telefoneRef}
          proximo={cidadeRef} />
        <Campo titulo="Cidade" valor={cidade} mudar={setCidade}
          dica="Sua cidade" referencia={cidadeRef}
          proximo={veiculoRef} />
        <Campo titulo="Veículo" valor={veiculo} mudar={setVeiculo}
          dica="Ex.: Honda CG ou carro" referencia={veiculoRef}
          proximo={placaRef} />
        <Campo titulo="Placa" valor={placa} mudar={setPlaca}
          dica="ABC1D23" referencia={placaRef} />

        <Botao titulo="FINALIZAR CADASTRO" destaque acao={cadastrar} />
        <Botao titulo="VOLTAR" acao={() => setTela('inicio')} />
      </View>
    );
  }

  function Login() {
    return (
      <View>
        <Cabecalho voltar={() => setTela('inicio')} />
        <Titulo texto="Bem-vindo de volta!"
          descricao="Acesse sua área profissional." />
        <Campo titulo="Telefone" valor={telefone}
          mudar={setTelefone} dica="Seu telefone" teclado="phone-pad" />
        <Botao titulo="ENTRAR" destaque acao={entrar} />
        <Botao titulo="CRIAR CONTA"
          acao={() => setTela('cadastro')} />
      </View>
    );
  }

  function Perfil() {
    return (
      <View>
        <Cabecalho voltar={() => setTela('painel')} />
        <Titulo texto="Meu perfil"
          descricao="Confira e atualize seus dados." />
        <Text style={styles.selo}>DADOS PROFISSIONAIS</Text>

        <Campo titulo="Nome completo" valor={nome}
          mudar={setNome} dica="Seu nome" />
        <Campo titulo="Telefone" valor={telefone}
          mudar={setTelefone} dica="Seu telefone" teclado="phone-pad" />
        <Campo titulo="Cidade" valor={cidade}
          mudar={setCidade} dica="Sua cidade" />
        <Campo titulo="Veículo" valor={veiculo}
          mudar={setVeiculo} dica="Seu veículo" />
        <Campo titulo="Placa" valor={placa}
          mudar={setPlaca} dica="Placa" />

        <Botao titulo="SALVAR ALTERAÇÕES" destaque
          acao={() => {
            Keyboard.dismiss();
            setUsuario(nome);
            Alert.alert('Perfil atualizado',
              'Alterações mantidas nesta demonstração.');
            setTela('painel');
          }} />
      </View>
    );
  }

  function Painel() {
    return (
      <View>
        <Cabecalho />
        <Text style={styles.selo}>ÁREA DO PROFISSIONAL</Text>
        <Titulo texto={`Olá, ${usuario || 'Profissional'}!`}
          descricao={`${tipo} • ${cidade || 'Sua região'}`} />

        <View style={styles.status}>
          <Text style={styles.statusTexto}>● MODO DE DEMONSTRAÇÃO</Text>
        </View>

        <View style={styles.resumo}>
          <View style={styles.resumoItem}>
            <Text style={styles.numero}>02</Text>
            <Text style={styles.resumoTexto}>Exemplos</Text>
          </View>
          <View style={styles.resumoItem}>
            <Text style={styles.numero}>01</Text>
            <Text style={styles.resumoTexto}>Região inicial</Text>
          </View>
        </View>

        <Text style={styles.secao}>OPORTUNIDADES</Text>
        <View style={styles.linha}>
          {['Todas', 'Entregas', 'Corridas'].map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setFiltro(item)}
              style={[styles.filtro, filtro === item && styles.filtroAtivo]}
            >
              <Text style={[
                styles.filtroTexto,
                filtro === item && styles.filtroTextoAtivo
              ]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {(filtro === 'Todas' || filtro === 'Entregas') && (
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>🏍️ Entrega demonstrativa</Text>
            <Text style={styles.descricao}>Porto Seguro - Centro</Text>
            <Text style={styles.aviso}>DADOS ILUSTRATIVOS</Text>
          </View>
        )}

        {(filtro === 'Todas' || filtro === 'Corridas') && (
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>🚘 Corrida demonstrativa</Text>
            <Text style={styles.descricao}>Porto Seguro - região central</Text>
            <Text style={styles.aviso}>DADOS ILUSTRATIVOS</Text>
          </View>
        )}

        <Text style={styles.secao}>MINHA CONTA</Text>
        <Botao titulo="👤 MEU PERFIL" acao={() => setTela('perfil')} />
        <Botao titulo="📋 HISTÓRICO" acao={() => setTela('historico')} />
        <Botao titulo="SAIR" acao={sair} />
      </View>
    );
  }

  function Historico() {
    return (
      <View>
        <Cabecalho voltar={() => setTela('painel')} />
        <Titulo texto="Meu histórico"
          descricao="Acompanhe suas atividades na plataforma." />
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>📋 Atividades</Text>
          <Text style={styles.descricao}>
            Ainda não existem atividades registradas.
          </Text>
          <Text style={styles.aviso}>ÁREA DEMONSTRATIVA</Text>
        </View>
        <Botao titulo="VOLTAR AO PAINEL"
          destaque acao={() => setTela('painel')} />
      </View>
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
          {tela === 'inicio' && <Inicio />}
          {tela === 'cadastro' && <Cadastro />}
          {tela === 'login' && <Login />}
          {tela === 'painel' && <Painel />}
          {tela === 'perfil' && <Perfil />}
          {tela === 'historico' && <Historico />}

          <Text style={styles.rodape}>
            RADAR PRO DRIVER • PORTO SEGURO - BA
          </Text>
          <Text style={styles.rodape}>VERSÃO 2.0 • DEMONSTRAÇÃO</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#080D14' },
  conteudo: { padding: 22, paddingBottom: 45, flexGrow: 1 },
  cabecalho: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2
  },
  subLogo: {
    color: VERDE,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 8
  },
  voltar: {
    alignSelf: 'flex-start',
    marginBottom: 18,
    padding: 8
  },
  voltarTexto: { color: VERDE, fontWeight: '900' },
  hero: {
    backgroundColor: '#111C29',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#263849'
  },
  selo: {
    color: VERDE,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    marginBottom: 10
  },
  tituloGrande: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    marginBottom: 12
  },
  descricao: {
    color: '#B7C1CD',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 13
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
  botaoVerde: { backgroundColor: VERDE, borderColor: VERDE },
  botaoPequeno: { padding: 10 },
  botaoTexto: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
  textoPreto: { color: '#071006' },
  secao: {
    color: VERDE,
    fontWeight: '900',
    fontSize: 16,
    marginTop: 28,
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
  icone: { fontSize: 30, marginBottom: 8 },
  campo: { marginTop: 15 },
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
  linha: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  status: {
    backgroundColor: '#25351E',
    borderRadius: 10,
    padding: 14,
    marginVertical: 15
  },
  statusTexto: { color: VERDE, fontWeight: '900', fontSize: 12 },
  aviso: {
    color: '#FFC928',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 8
  },
  resumo: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 12
  },
  resumoItem: {
    flex: 1,
    backgroundColor: '#111C29',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center'
  },
  numero: { color: VERDE, fontSize: 26, fontWeight: '900' },
  resumoTexto: { color: '#B7C1CD', marginTop: 5 },
  filtro: {
    flex: 1,
    padding: 10,
    borderRadius: 9,
    backgroundColor: '#172332',
    alignItems: 'center'
  },
  filtroAtivo: { backgroundColor: VERDE },
  filtroTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  filtroTextoAtivo: { color: '#071006' },
  rodape: {
    color: '#657487',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 25,
    letterSpacing: 1
  }
});
