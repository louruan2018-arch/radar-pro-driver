
import React, { useState, useRef, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import * as Location from 'expo-location';
import OfferAnalyzer from './OfferAnalyzer';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

// ==========================================
// COMPONENTES FIXOS — FORA DA FUNÇÃO APP
// ==========================================

function BrandMark({ size = 86 }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 3, borderColor: '#39F500', alignItems: 'center', justifyContent: 'center', backgroundColor: '#071008', shadowColor: '#39F500', shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 }}>
      <View style={{ position: 'absolute', width: size * 0.72, height: size * 0.72, borderRadius: size, borderWidth: 1, borderColor: '#237F16' }} />
      <View style={{ position: 'absolute', width: size * 0.48, height: size * 0.48, borderRadius: size, borderWidth: 1, borderColor: '#237F16' }} />
      <Text style={{ color: '#39F500', fontSize: size * 0.43, fontWeight: '900', lineHeight: size * 0.55 }}>⌖</Text>
      <View style={{ position: 'absolute', bottom: size * 0.12, width: size * 0.48, height: 3, backgroundColor: '#F4F7F2', transform: [{ rotate: '-24deg' }] }} />
    </View>
  );
}

function Botao({ titulo, onPress, secundario = false }) {
  return (
    <TouchableOpacity
      style={[styles.botao, secundario && styles.botaoSecundario]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[
        styles.textoBotao,
        secundario && styles.textoBotaoSecundario
      ]}>
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

function Campo({
  titulo,
  valor,
  onChangeText,
  placeholder,
  teclado = 'default',
  referencia,
  proximaReferencia,
  senha = false,
}) {
  const [mostrarSenha, setMostrarSenha] = useState(false);

  return (
    <View style={styles.campoContainer}>
      <Text style={styles.rotulo}>{titulo}</Text>
      <TextInput
        ref={referencia}
        style={styles.input}
        value={valor}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9AA8B2"
        keyboardType={teclado}
        secureTextEntry={senha && !mostrarSenha}
        autoCapitalize="none"
        autoCorrect={false}
        blurOnSubmit={false}
        returnKeyType={proximaReferencia ? 'next' : 'done'}
        onSubmitEditing={() => {
          if (proximaReferencia?.current) {
            proximaReferencia.current.focus();
          }
        }}
      />
      {senha ? (
        <TouchableOpacity
          onPress={() => setMostrarSenha((atual) => !atual)}
          style={{ alignSelf: 'flex-end', paddingTop: 8, paddingHorizontal: 4 }}
        >
          <Text style={{ color: '#39F500', fontSize: 12, fontWeight: 'bold' }}>
            {mostrarSenha ? 'OCULTAR SENHA' : 'MOSTRAR SENHA'}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function Cabecalho({ voltar, titulo = 'RADAR PRO DRIVER' }) {
  return (
    <View style={styles.cabecalho}>
      {voltar ? (
        <TouchableOpacity onPress={voltar} style={styles.voltar}>
          <Text style={styles.voltarTexto}>‹ Voltar</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.logoPequeno}>{titulo}</Text>
    </View>
  );
}

function Titulo({ texto, descricao }) {
  return (
    <View style={styles.tituloContainer}>
      <Text style={styles.titulo}>{texto}</Text>
      {!!descricao && <Text style={styles.descricao}>{descricao}</Text>}
    </View>
  );
}

// ==========================================
// APLICATIVO
// ==========================================

export default function App() {
  const [tela, setTela] = useState('inicio');
  const [tipo, setTipo] = useState('Motoboy');

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cidade, setCidade] = useState('');
  const [veiculo, setVeiculo] = useState('');
  const [placa, setPlaca] = useState('');
  const [senha, setSenha] = useState('');

  const [filtro, setFiltro] = useState('Todas');
  const [localizacao, setLocalizacao] = useState(null);
  const [previsao, setPrevisao] = useState(null);
  const [carregandoGPS, setCarregandoGPS] = useState(false);
  const [erroGPS, setErroGPS] = useState('');
  const [perfilCarregado, setPerfilCarregado] = useState(false);

  useEffect(() => {
    async function carregarPerfilSalvo() {
      try {
        const salvo = await AsyncStorage.getItem('@radar_pro_driver/perfil');
        if (salvo) {
          const dados = JSON.parse(salvo);
          setTipo(dados.tipo || 'Motoboy');
          setNome(dados.nome || '');
          setTelefone(dados.telefone || '');
          setCidade(dados.cidade || '');
          setVeiculo(dados.veiculo || '');
          setPlaca(dados.placa || '');
        }
      } catch (erro) {
        console.warn('Não foi possível carregar o perfil salvo.', erro);
      } finally {
        setPerfilCarregado(true);
      }
    }
    carregarPerfilSalvo();
  }, []);

  useEffect(() => {
    if (!perfilCarregado) return;
    const dados = { tipo, nome, telefone, cidade, veiculo, placa };
    AsyncStorage.setItem('@radar_pro_driver/perfil', JSON.stringify(dados))
      .catch((erro) => console.warn('Não foi possível salvar o perfil.', erro));
  }, [perfilCarregado, tipo, nome, telefone, cidade, veiculo, placa]);

  // Restaura a sessão segura do Supabase quando o aplicativo é aberto novamente.
  // Espera o perfil local carregar para que os dados da nuvem prevaleçam.
  useEffect(() => {
    if (!perfilCarregado) return undefined;

    let ativo = true;

    async function restaurarSessao() {
      try {
        const { data: sessaoData, error: sessaoErro } = await supabase.auth.getSession();
        if (sessaoErro) throw sessaoErro;
        if (!ativo || !sessaoData.session) return;

        const { data: perfil, error: perfilErro } = await supabase
          .from('profiles')
          .select('full_name, phone, city, professional_type, vehicle, plate')
          .eq('id', sessaoData.session.user.id)
          .maybeSingle();

        if (perfilErro) throw perfilErro;
        if (!ativo) return;

        if (perfil) {
          setNome(perfil.full_name || '');
          setTelefone(perfil.phone || '');
          setCidade(perfil.city || '');
          setTipo(perfil.professional_type || 'Motoboy');
          setVeiculo(perfil.vehicle || '');
          setPlaca(perfil.plate || '');
          setTela('painel');
        } else {
          setTela('perfil');
        }
      } catch (erro) {
        console.warn('Não foi possível restaurar a sessão.', erro);
      }
    }

    restaurarSessao();
    return () => {
      ativo = false;
    };
  }, [perfilCarregado]);
  const [oportunidades, setOportunidades] = useState([]);
  const [carregandoOportunidades, setCarregandoOportunidades] = useState(false);
  const [erroOportunidades, setErroOportunidades] = useState('');
  const [historico, setHistorico] = useState([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [erroHistorico, setErroHistorico] = useState('');

  useEffect(() => {
    if (tela !== 'painel') return undefined;

    let ativo = true;

    async function carregarOportunidades() {
      setCarregandoOportunidades(true);
      setErroOportunidades('');
      try {
        const { data: usuarioData, error: usuarioErro } = await supabase.auth.getUser();
        if (usuarioErro) throw usuarioErro;
        if (!usuarioData.user) {
          setOportunidades([]);
          return;
        }

        const { data, error } = await supabase
          .from('opportunities')
          .select('id, professional_type, title, description, city, pay_amount, created_at')
          .eq('status', 'open')
          .eq('professional_type', tipo)
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (!ativo) return;

        setOportunidades((data || []).map((item) => ({
          id: item.id,
          tipo: item.professional_type,
          titulo: item.title,
          descricao: item.description,
          cidade: item.city,
          valor: item.pay_amount == null
            ? 'A combinar'
            : Number(item.pay_amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        })));
      } catch (erro) {
        if (ativo) {
          setOportunidades([]);
          setErroOportunidades(erro.message || 'Não foi possível carregar as oportunidades.');
        }
      } finally {
        if (ativo) setCarregandoOportunidades(false);
      }
    }

    carregarOportunidades();
    return () => {
      ativo = false;
    };
  }, [tela, tipo]);

  useEffect(() => {
    if (tela !== 'historico') return undefined;

    let ativo = true;

    async function carregarHistorico() {
      setCarregandoHistorico(true);
      setErroHistorico('');
      try {
        const { data: usuarioData, error: usuarioErro } = await supabase.auth.getUser();
        if (usuarioErro) throw usuarioErro;
        if (!usuarioData.user) {
          setHistorico([]);
          return;
        }

        const { data, error } = await supabase
          .from('applications')
          .select('id, status, created_at, opportunity:opportunities(title, city, pay_amount)')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (ativo) setHistorico(data || []);
      } catch (erro) {
        if (ativo) {
          setHistorico([]);
          setErroHistorico(erro.message || 'Não foi possível carregar seu histórico.');
        }
      } finally {
        if (ativo) setCarregandoHistorico(false);
      }
    }

    carregarHistorico();
    return () => {
      ativo = false;
    };
  }, [tela]);

  const nomeRef = useRef(null);
  const telefoneRef = useRef(null);
  const cidadeRef = useRef(null);
  const veiculoRef = useRef(null);
  const placaRef = useRef(null);
  const senhaRef = useRef(null);

  function limparTeclado() {
    // Não é chamado durante a digitação.
  }

  function telefoneInternacional(valor) {
    const digitos = String(valor || '').replace(/\D/g, '');
    if (digitos.startsWith('55')) return '+' + digitos;
    return '+55' + digitos;
  }

  // O telefone vira um identificador interno de login. Não é um e-mail real
  // e não exige SMS, Twilio ou uma caixa de entrada.
  function emailDeAcesso(valor) {
    const telefoneAuth = telefoneInternacional(valor);
    const digitos = telefoneAuth.replace(/\D/g, '');
    return digitos + '@contas.radarprodriver.app';
  }

  async function cadastrar() {
    if (!nome.trim() || !telefone.trim() || !cidade.trim() || !senha.trim()) {
      Alert.alert(
        'Atenção',
        'Preencha nome, telefone, cidade e crie uma senha para continuar.'
      );
      return;
    }

    if (senha.trim().length < 6) {
      Alert.alert('Senha muito curta', 'Crie uma senha com pelo menos 6 caracteres.');
      return;
    }

    try {
      const telefoneAuth = telefoneInternacional(telefone);
      const emailInterno = emailDeAcesso(telefone);
      const { data, error } = await supabase.auth.signUp({
        email: emailInterno,
        password: senha,
        options: {
          data: {
            full_name: nome.trim(),
            city: cidade.trim(),
            professional_type: tipo,
            vehicle: veiculo.trim(),
            plate: placa.trim().toUpperCase(),
          },
        },
      });
      if (error) throw error;
      if (!data.session) {
        Alert.alert(
          'Confirmação de e-mail ativada',
          'Para entrar sem SMS nem e-mail, é necessário desativar “Confirm email” nas configurações de autenticação do Supabase. O aplicativo usa um endereço interno automático, que não recebe mensagens.'
        );
        return;
      }
      const { error: perfilErro } = await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: nome.trim(),
        phone: telefoneAuth,
        city: cidade.trim(),
        professional_type: tipo,
        vehicle: veiculo.trim() || null,
        plate: placa.trim().toUpperCase() || null,
      });
      if (perfilErro) throw perfilErro;
      setTelefone(telefoneAuth);
      Alert.alert('Cadastro criado!', 'Sua conta foi criada com sucesso.', [
        { text: 'Continuar', onPress: () => setTela('painel') },
      ]);
    } catch (erro) {
      Alert.alert('Não foi possível criar a conta', erro.message || 'Verifique os dados e tente novamente.');
    }
  }

  async function entrar() {
    if (!telefone.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Digite seu telefone e sua senha.');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailDeAcesso(telefone),
        password: senha,
      });
      if (error) throw error;
      const { data: perfil, error: perfilErro } = await supabase
        .from('profiles')
        .select('full_name, phone, city, professional_type, vehicle, plate')
        .eq('id', data.user.id)
        .maybeSingle();
      if (perfilErro) throw perfilErro;
      if (perfil) {
        setNome(perfil.full_name || '');
        setTelefone(perfil.phone || telefoneInternacional(telefone));
        setCidade(perfil.city || '');
        setTipo(perfil.professional_type || 'Motoboy');
        setVeiculo(perfil.vehicle || '');
        setPlaca(perfil.plate || '');
      }
      setSenha('');
      setTela('painel');
    } catch (erro) {
      Alert.alert('Não foi possível entrar', erro.message || 'Confira telefone e senha.');
    }
  }

  async function candidatar(oportunidade) {
    try {
      const { data: usuarioData, error: usuarioErro } = await supabase.auth.getUser();
      if (usuarioErro) throw usuarioErro;
      if (!usuarioData.user) {
        Alert.alert('Entre na sua conta', 'Faça login para se candidatar a uma oportunidade.');
        setTela('login');
        return;
      }

      const { error } = await supabase.from('applications').insert({
        opportunity_id: oportunidade.id,
        applicant_id: usuarioData.user.id,
      });

      if (error?.code === '23505') {
        Alert.alert('Candidatura já enviada', 'Você já se candidatou a esta oportunidade.');
        return;
      }
      if (error) throw error;

      Alert.alert('Candidatura enviada!', 'Sua candidatura foi registrada. O responsável pela oportunidade poderá analisá-la.');
    } catch (erro) {
      Alert.alert('Não foi possível se candidatar', erro.message || 'Tente novamente mais tarde.');
    }
  }

  async function salvarPerfil() {
    try {
      const { data: usuario } = await supabase.auth.getUser();
      if (!usuario.user) {
        Alert.alert('Sessão encerrada', 'Entre novamente para salvar seu perfil.');
        setTela('login');
        return;
      }
      const { error } = await supabase.from('profiles').upsert({
        id: usuario.user.id,
        full_name: nome.trim(),
        phone: telefoneInternacional(telefone),
        city: cidade.trim(),
        professional_type: tipo,
        vehicle: veiculo.trim() || null,
        plate: placa.trim().toUpperCase() || null,
      });
      if (error) throw error;
      setTelefone(telefoneInternacional(telefone));
      Alert.alert('Perfil salvo', 'Seus dados foram atualizados na sua conta.', [
        { text: 'OK', onPress: () => setTela('painel') },
      ]);
    } catch (erro) {
      Alert.alert('Não foi possível salvar', 'Verifique o espaço disponível no aparelho e tente novamente.');
    }
  }

  function selecionarTipo(novoTipo) {
    setTipo(novoTipo);
    setFiltro('Todas');
  }

  function descricaoTempo(codigo) {
    if (codigo === 0) return 'Céu limpo';
    if ([1, 2].includes(codigo)) return 'Poucas nuvens';
    if (codigo === 3) return 'Nublado';
    if ([45, 48].includes(codigo)) return 'Neblina';
    if ([51, 53, 55, 56, 57].includes(codigo)) return 'Garoa';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return 'Chuva';
    if ([71, 73, 75, 77, 85, 86].includes(codigo)) return 'Neve';
    if ([95, 96, 99].includes(codigo)) return 'Tempestade';
    return 'Condição variável';
  }

  async function buscarLocalizacao() {
    setCarregandoGPS(true);
    setErroGPS('');
    try {
      const permissao = await Location.requestForegroundPermissionsAsync();
      if (permissao.status !== 'granted') {
        setErroGPS('Permita o acesso à localização nas configurações do celular.');
        return;
      }
      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const latitude = posicao.coords.latitude;
      const longitude = posicao.coords.longitude;
      setLocalizacao({ latitude, longitude });

      const url = 'https://api.open-meteo.com/v1/forecast'
        + '?latitude=' + latitude
        + '&longitude=' + longitude
        + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m'
        + '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max'
        + '&forecast_days=3&timezone=auto';
      const resposta = await fetch(url);
      if (!resposta.ok) throw new Error('Não foi possível consultar a previsão.');
      const dados = await resposta.json();
      setPrevisao(dados);
    } catch (erro) {
      setErroGPS(erro.message || 'Não foi possível obter a localização. Verifique o GPS e a internet.');
    } finally {
      setCarregandoGPS(false);
    }
  }

  function abrirMapa() {
    if (!localizacao) return;
    const url = 'https://www.google.com/maps/search/?api=1&query='
      + localizacao.latitude + ',' + localizacao.longitude;
    Linking.openURL(url).catch(() => {
      Alert.alert('Mapa indisponível', 'Não foi possível abrir o aplicativo de mapas.');
    });
  }

  function sair() {
    Alert.alert(
      'Sair da conta?',
      'Deseja voltar à tela inicial do Radar Pro Driver?',
      [
        { text: 'Continuar no app', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            supabase.auth.signOut().catch(() => {});
            setSenha('');
            setFiltro('Todas');
            setTela('inicio');
          },
        },
      ]
    );
  }

  // ========================================
  // TELA INICIAL
  // ========================================

  function Inicio() {
    return (
      <View style={styles.conteudo}>
        <View style={styles.logoArea}>
          <BrandMark size={112} />
          <Text style={styles.logoGrande}>RADAR</Text>
          <Text style={styles.logoSubtitulo}>PRO DRIVER</Text>
          <View style={styles.linhaRadar}>
            <View style={styles.pontoRadar} />
            <Text style={styles.radarTexto}>MOTOBOYS  •  MOTORISTAS DE CARRO</Text>
          </View>
          <Text style={styles.fraseLogo}>
            SUA ROTA. SUA FORÇA. SUA CONQUISTA.
          </Text>
        </View>

        <View style={styles.cardBoasVindas}>
          <Text style={styles.cardTitulo}>
            Bem-vindo ao Radar Pro Driver
          </Text>
          <Text style={styles.cardDescricao}>
            Conectando profissionais de duas e quatro rodas a novas oportunidades.
          </Text>
        </View>

        <Botao
          titulo="CRIAR MINHA CONTA"
          onPress={() => setTela('cadastro')}
        />

        <Botao
          titulo="JÁ TENHO CONTA"
          secundario
          onPress={() => setTela('login')}
        />

        <Text style={styles.rodape}>
          MOBILIDADE • OPORTUNIDADE • CONEXÃO
        </Text>
      </View>
    );
  }

  // ========================================
  // TELA DE CADASTRO
  // ========================================

  function Cadastro() {
    return (
      <View style={styles.conteudo}>
        <Cabecalho voltar={() => setTela('inicio')} />

        <Titulo
          texto="Criar cadastro"
          descricao="Informe seus dados para começar."
        />

        <Text style={styles.rotulo}>ESCOLHA SEU PERFIL</Text>

        <View style={styles.linhaTipos}>
          <TouchableOpacity
            style={[
              styles.tipoBotao,
              tipo === 'Motoboy' && styles.tipoSelecionado,
            ]}
            onPress={() => selecionarTipo('Motoboy')}
          >
            <Text style={[
              styles.tipoTexto,
              tipo === 'Motoboy' && styles.tipoTextoSelecionado,
            ]}>
              🏍️ Motoboy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tipoBotao,
              tipo === 'Motorista de carro' && styles.tipoSelecionado,
            ]}
            onPress={() => selecionarTipo('Motorista de carro')}
          >
            <Text style={[
              styles.tipoTexto,
              tipo === 'Motorista de carro' && styles.tipoTextoSelecionado,
            ]}>
              🚗 Motorista de carro
            </Text>
          </TouchableOpacity>
        </View>

        <Campo
          titulo="Nome completo"
          valor={nome}
          onChangeText={setNome}
          placeholder="Digite seu nome"
          referencia={nomeRef}
          proximaReferencia={telefoneRef}
        />

        <Campo
          titulo="Telefone"
          valor={telefone}
          onChangeText={setTelefone}
          placeholder="(00) 00000-0000"
          teclado="phone-pad"
          referencia={telefoneRef}
          proximaReferencia={cidadeRef}
        />

        <Campo
          titulo="Cidade"
          valor={cidade}
          onChangeText={setCidade}
          placeholder="Sua cidade"
          referencia={cidadeRef}
          proximaReferencia={veiculoRef}
        />

        <Campo
          titulo="Veículo"
          valor={veiculo}
          onChangeText={setVeiculo}
          placeholder={tipo === 'Motoboy' ? 'Ex.: Honda CG 160' : 'Ex.: Chevrolet Onix'}
          referencia={veiculoRef}
          proximaReferencia={placaRef}
        />

        <Campo
          titulo="Placa"
          valor={placa}
          onChangeText={setPlaca}
          placeholder="ABC1D23"
          referencia={placaRef}
          proximaReferencia={senhaRef}
        />

        <Campo
          titulo="Criar senha"
          valor={senha}
          onChangeText={setSenha}
          placeholder="Mínimo de 6 caracteres"
          referencia={senhaRef}
          senha
        />

        <Botao titulo="FINALIZAR CADASTRO" onPress={cadastrar} />

        <TouchableOpacity onPress={() => setTela('login')}>
          <Text style={styles.linkTexto}>
            Já possui conta? Entrar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ========================================
  // TELA DE LOGIN
  // ========================================

  function Login() {
    return (
      <View style={styles.conteudo}>
        <Cabecalho voltar={() => setTela('inicio')} />

        <Titulo
          texto="Acessar conta"
          descricao="Entre para continuar."
        />

        <Campo
          titulo="Telefone"
          valor={telefone}
          onChangeText={setTelefone}
          placeholder="Digite seu telefone"
          teclado="phone-pad"
          referencia={telefoneRef}
          proximaReferencia={senhaRef}
        />

        <Campo
          titulo="Senha"
          valor={senha}
          onChangeText={setSenha}
          placeholder="Digite sua senha"
          referencia={senhaRef}
          senha
        />

        <Botao titulo="ENTRAR" onPress={entrar} />

        <TouchableOpacity onPress={() => setTela('cadastro')}>
          <Text style={styles.linkTexto}>
            Ainda não tem cadastro? Criar conta
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ========================================
  // PAINEL PRINCIPAL
  // ========================================

  function Painel() {
    const lista = oportunidades.filter((item) => item.tipo === tipo);
    return (
      <View style={[styles.conteudo, { backgroundColor: '#070B09' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BrandMark size={54} />
            <View><Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900', letterSpacing: 1 }}>RADAR <Text style={{ color: '#39F500' }}>PRO</Text></Text><Text style={{ color: '#C3CCC4', fontSize: 11, letterSpacing: 3, fontWeight: '800' }}>DRIVER</Text></View>
          </View>
          <TouchableOpacity onPress={() => setTela('perfil')} style={{ padding: 11, borderRadius: 14, borderWidth: 1, borderColor: '#26352D', backgroundColor: '#111916' }}><Text style={{ color: '#39F500', fontSize: 20 }}>⚙</Text></TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <View style={{ flex: 1 }}><Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>Olá, {nome || 'motorista'}!</Text><Text style={{ color: '#AAB7AC', fontSize: 12, marginTop: 4 }}>{tipo}  •  {cidade || 'Sua região'}</Text></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 30, paddingHorizontal: 11, paddingVertical: 8, backgroundColor: '#10220E', borderWidth: 1, borderColor: '#237F16' }}><View style={{ width: 7, height: 7, borderRadius: 5, backgroundColor: '#39F500', marginRight: 7 }} /><Text style={{ color: '#65FF39', fontSize: 10, fontWeight: '900' }}>ATIVO</Text></View>
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: '#111916', borderWidth: 1, borderColor: '#29372E', borderRadius: 15, padding: 5, marginBottom: 18 }}>
          {['Motorista de carro','Motoboy'].map((item) => <TouchableOpacity key={item} onPress={() => selecionarTipo(item)} style={{ flex: 1, borderRadius: 11, paddingVertical: 12, alignItems: 'center', backgroundColor: tipo === item ? '#39F500' : 'transparent' }}><Text style={{ color: tipo === item ? '#071008' : '#CBD5CD', fontSize: 12, fontWeight: '900' }}>{item === 'Motoboy' ? '🏍  MOTO' : '🚘  CARRO'}</Text></TouchableOpacity>)}
        </View>
        <View style={{ backgroundColor: '#101713', borderWidth: 1, borderColor: '#2C4930', borderRadius: 19, padding: 17, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 }}><Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900', letterSpacing: 1 }}>SEU PAINEL DE TRABALHO</Text><Text style={{ color: '#70F64C', fontSize: 10, fontWeight: '800' }}>VISÃO GERAL</Text></View>
          <Text style={{ color: '#AAB7AC', fontSize: 12, lineHeight: 19 }}>Avalie ofertas, acompanhe sua localização e encontre oportunidades na sua região.</Text>
          <View style={{ flexDirection: 'row', gap: 9, marginTop: 17 }}>
            <TouchableOpacity onPress={() => setTela('analisador')} style={{ flex: 1, backgroundColor: '#39F500', borderRadius: 13, paddingVertical: 15, alignItems: 'center' }}><Text style={{ color: '#071008', fontSize: 12, fontWeight: '900' }}>⌕  ANALISAR OFERTA</Text></TouchableOpacity>
            <TouchableOpacity onPress={buscarLocalizacao} style={{ backgroundColor: '#18231C', borderWidth: 1, borderColor: '#3B6331', borderRadius: 13, paddingHorizontal: 15, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: '#7BFF55', fontSize: 19 }}>⌖</Text><Text style={{ color: '#C9D5C8', fontSize: 9, fontWeight: '800' }}>GPS</Text></TouchableOpacity>
          </View>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginBottom: 11 }}>ACESSO RÁPIDO</Text>
        <View style={{ flexDirection: 'row', gap: 9, marginBottom: 20 }}>
          {[{ icon: '⌕', label: 'Analisar', action: () => setTela('analisador') },{ icon: '⌖', label: 'Mapa', action: () => localizacao ? abrirMapa() : buscarLocalizacao() },{ icon: '◷', label: 'Histórico', action: () => setTela('historico') },{ icon: '♙', label: 'Perfil', action: () => setTela('perfil') }].map((item) => <TouchableOpacity key={item.label} onPress={item.action} style={{ flex: 1, minHeight: 78, backgroundColor: '#111916', borderRadius: 14, borderWidth: 1, borderColor: '#26352D', alignItems: 'center', justifyContent: 'center', padding: 7 }}><Text style={{ color: '#39F500', fontSize: 23, fontWeight: '900' }}>{item.icon}</Text><Text style={{ color: '#D4DDD5', fontSize: 10, fontWeight: '800', marginTop: 5 }}>{item.label}</Text></TouchableOpacity>)}
        </View>
        <View style={{ backgroundColor: '#0E1A10', borderWidth: 1, borderColor: '#39F500', borderRadius: 17, padding: 16, marginBottom: 20 }}>
          <Text style={{ color: '#39F500', fontSize: 10, fontWeight: '900', letterSpacing: 1 }}>RADAR AUTOMÁTICO</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 6 }}>Detectar ofertas na tela</Text>
          <Text style={{ color: '#B8C8B8', fontSize: 12, lineHeight: 18, marginTop: 7 }}>Ative o serviço de acessibilidade do Radar para tentar ler ofertas compatíveis do Uber, 99 e iFood. A leitura e os cálculos são feitos no aparelho; o Radar não aceita nem recusa corridas.</Text>
          <TouchableOpacity onPress={() => Linking.sendIntent('android.settings.ACCESSIBILITY_SETTINGS').catch(() => Alert.alert('Ajustes do Android', 'Abra Configurações > Acessibilidade > Apps instalados > Radar Pro Driver e ative o serviço.'))} style={{ marginTop: 13, borderRadius: 11, backgroundColor: '#39F500', padding: 13, alignItems: 'center' }}>
            <Text style={{ color: '#071008', fontSize: 11, fontWeight: '900' }}>ATIVAR LEITURA AUTOMÁTICA</Text>
          </TouchableOpacity>
          <Text style={{ color: '#8FA08F', fontSize: 10, marginTop: 9 }}>A compatibilidade depende de como cada aplicativo exibe os dados da oferta. Não funciona em todos os cartões ainda.</Text>
        </View>
        <View style={{ backgroundColor: '#101713', borderWidth: 1, borderColor: '#26352D', borderRadius: 17, padding: 16, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><Text style={{ color: '#79F85A', fontSize: 10, fontWeight: '900', letterSpacing: 1 }}>GPS E PREVISÃO DO TEMPO</Text><Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginTop: 5 }}>Condições da sua região</Text></View><Text style={{ color: '#39F500', fontSize: 26 }}>☼</Text></View>
          <Text style={{ color: '#AAB7AC', fontSize: 12, lineHeight: 18, marginTop: 9 }}>{localizacao ? 'GPS localizado: ' + localizacao.latitude.toFixed(4) + ', ' + localizacao.longitude.toFixed(4) : 'Ative o GPS para consultar sua posição e a previsão local.'}</Text>
          {previsao?.current ? <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginTop: 10 }}>{Math.round(previsao.current.temperature_2m)}°C  •  {descricaoTempo(previsao.current.weather_code)}  •  Chuva {previsao.current.precipitation} mm</Text> : null}
          {erroGPS ? <Text style={{ color: '#FFD17A', fontSize: 11, marginTop: 8 }}>{erroGPS}</Text> : null}
          <TouchableOpacity onPress={buscarLocalizacao} style={{ marginTop: 13, borderRadius: 11, borderWidth: 1, borderColor: '#3B6331', padding: 12, alignItems: 'center' }}><Text style={{ color: '#7BFF55', fontSize: 11, fontWeight: '900' }}>{carregandoGPS ? 'LOCALIZANDO...' : 'ATUALIZAR LOCALIZAÇÃO E CLIMA'}</Text></TouchableOpacity>
          {localizacao ? <TouchableOpacity onPress={abrirMapa} style={{ padding: 10, alignItems: 'center' }}><Text style={{ color: '#C7D5C8', fontSize: 11 }}>ABRIR NO GOOGLE MAPS</Text></TouchableOpacity> : null}
          {previsao?.daily ? <Text style={{ color: '#AAB7AC', fontSize: 10, marginTop: 6 }}>Próximos dias: {previsao.daily.temperature_2m_max.map((v,i) => Math.round(v) + '°').join('  /  ')}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}><Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>OPORTUNIDADES</Text><Text style={{ color: '#79F85A', fontSize: 10, fontWeight: '800' }}>{lista.length} DISPONÍVEIS</Text></View>
        {carregandoOportunidades ? <Text style={styles.vazio}>Buscando oportunidades...</Text> : erroOportunidades ? <Text style={styles.erroClima}>{erroOportunidades}</Text> : lista.length === 0 ? <View style={{ backgroundColor: '#111916', borderRadius: 14, borderWidth: 1, borderColor: '#26352D', padding: 17 }}><Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>Nenhuma oportunidade aberta por enquanto.</Text><Text style={{ color: '#AAB7AC', fontSize: 11, lineHeight: 17, marginTop: 6 }}>Quando houver vagas para {tipo.toLowerCase()}, elas aparecerão aqui.</Text></View> : lista.map((item) => <View key={item.id} style={[styles.cardOportunidade, { backgroundColor: '#111916', borderColor: '#26352D' }]}><View style={styles.oportunidadeTopo}><Text style={styles.oportunidadeTipo}>{item.tipo.toUpperCase()}</Text><Text style={styles.oportunidadeValor}>{item.valor}</Text></View><Text style={styles.oportunidadeTitulo}>{item.titulo}</Text><Text style={styles.oportunidadeDescricao}>{item.descricao}</Text><Text style={styles.distancia}>Cidade: {item.cidade}</Text><Botao titulo="VER OPORTUNIDADE" onPress={() => candidatar(item)} /></View>)}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#101713', borderTopWidth: 1, borderColor: '#26352D', borderRadius: 16, paddingVertical: 15, marginTop: 24 }}>
          {[{t:'Início',i:'⌂',a:()=>setTela('painel')},{t:'Analisar',i:'⌕',a:()=>setTela('analisador')},{t:'Histórico',i:'◷',a:()=>setTela('historico')},{t:'Perfil',i:'♙',a:()=>setTela('perfil')}].map((item) => <TouchableOpacity key={item.t} onPress={item.a} style={{ alignItems: 'center', minWidth: 55 }}><Text style={{ color: '#39F500', fontSize: 19, fontWeight: '900' }}>{item.i}</Text><Text style={{ color: '#D2DBD3', fontSize: 10, fontWeight: '800', marginTop: 4 }}>{item.t}</Text></TouchableOpacity>)}
        </View>
      </View>
    );
  }

  function Perfil() {
    return (
      <View style={styles.conteudo}>
        <Cabecalho voltar={() => setTela('painel')} />

        <Titulo
          texto="Meu perfil"
          descricao="Confira e atualize seus dados."
        />

        <Text style={styles.rotulo}>TIPO DE PROFISSIONAL</Text>
        <View style={styles.linhaTipos}>
          <TouchableOpacity
            style={[
              styles.tipoBotao,
              tipo === 'Motoboy' && styles.tipoSelecionado,
            ]}
            onPress={() => selecionarTipo('Motoboy')}
          >
            <Text style={[
              styles.tipoTexto,
              tipo === 'Motoboy' && styles.tipoTextoSelecionado,
            ]}>
              🏍️ Motoboy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tipoBotao,
              tipo === 'Motorista de carro' && styles.tipoSelecionado,
            ]}
            onPress={() => selecionarTipo('Motorista de carro')}
          >
            <Text style={[
              styles.tipoTexto,
              tipo === 'Motorista de carro' && styles.tipoTextoSelecionado,
            ]}>
              🚗 Motorista de carro
            </Text>
          </TouchableOpacity>
        </View>

        <Campo
          titulo="Nome completo"
          valor={nome}
          onChangeText={setNome}
          placeholder="Seu nome"
          referencia={nomeRef}
          proximaReferencia={telefoneRef}
        />

        <Campo
          titulo="Telefone"
          valor={telefone}
          onChangeText={setTelefone}
          placeholder="Seu telefone"
          teclado="phone-pad"
          referencia={telefoneRef}
          proximaReferencia={cidadeRef}
        />

        <Campo
          titulo="Cidade"
          valor={cidade}
          onChangeText={setCidade}
          placeholder="Sua cidade"
          referencia={cidadeRef}
          proximaReferencia={veiculoRef}
        />

        <Campo
          titulo="Veículo"
          valor={veiculo}
          onChangeText={setVeiculo}
          placeholder="Seu veículo"
          referencia={veiculoRef}
          proximaReferencia={placaRef}
        />

        <Campo
          titulo="Placa"
          valor={placa}
          onChangeText={setPlaca}
          placeholder="Placa"
          referencia={placaRef}
        />

        <Botao titulo="SALVAR ALTERAÇÕES" onPress={salvarPerfil} />

        <Botao
          titulo="VOLTAR AO PAINEL"
          secundario
          onPress={() => setTela('painel')}
        />
      </View>
    );
  }

  // ========================================
  // TELA DE HISTÓRICO
  // ========================================

  function Historico() {
    return (
      <View style={styles.conteudo}>
        <Cabecalho voltar={() => setTela('painel')} />

        <Titulo
          texto="Meu histórico"
          descricao="Acompanhe suas atividades."
        />

        {carregandoHistorico ? (
          <Text style={styles.vazio}>Carregando suas candidaturas...</Text>
        ) : erroHistorico ? (
          <Text style={styles.erroClima}>{erroHistorico}</Text>
        ) : historico.length === 0 ? (
          <View style={styles.cardHistorico}>
            <Text style={styles.historicoTitulo}>Ainda não há candidaturas</Text>
            <Text style={styles.historicoDescricao}>
              Quando você se candidatar a uma oportunidade, ela aparecerá aqui.
            </Text>
          </View>
        ) : (
          historico.map((item) => (
            <View key={item.id} style={styles.cardHistorico}>
              <Text style={styles.historicoTitulo}>
                {item.opportunity?.title || 'Oportunidade'}
              </Text>
              <Text style={styles.historicoDescricao}>
                {item.opportunity?.city || 'Cidade não informada'}
              </Text>
              <Text style={styles.historicoDescricao}>
                Situação: {item.status === 'pending' ? 'Em análise' : item.status === 'accepted' ? 'Aceita' : item.status === 'rejected' ? 'Não selecionada' : 'Retirada'}
              </Text>
            </View>
          ))
        )}

        <Botao
          titulo="VOLTAR AO PAINEL"
          onPress={() => setTela('painel')}
        />
      </View>
    );
  }

  // ========================================
  // RENDERIZAÇÃO
  // IMPORTANTE: CHAMADAS DIRETAS DAS FUNÇÕES
  // NÃO USAR <Cadastro />, <Login /> ETC.
  // ========================================

  function renderizarTela() {
    if (tela === 'inicio') return Inicio();
    if (tela === 'cadastro') return Cadastro();
    if (tela === 'login') return Login();
    if (tela === 'painel') return Painel();
    if (tela === 'analisador') return <OfferAnalyzer tipo={tipo} onBack={() => setTela('painel')} />;
    if (tela === 'perfil') return Perfil();
    if (tela === 'historico') return Historico();
    return Inicio();
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#18232C"
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollConteudo}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets={false}
        >
          {renderizarTela()}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ==========================================
// ESTILOS
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B09',
  },
  flex: {
    flex: 1,
  },
  scrollConteudo: {
    flexGrow: 1,
    paddingBottom: 35,
  },
  conteudo: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 25,
  },
  logoArea: {
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 35,
  },
  simboloLogo: {
    width: 104,
    height: 104,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#D0FF78',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: '#101713',
    shadowColor: '#B5FF35',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  simboloTexto: {
    color: '#B5FF35',
    fontSize: 58,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  logoGrande: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 3,
  },
  logoSubtitulo: {
    color: '#B5FF35',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 7,
  },
  fraseLogo: {
    color: '#C4CFD7',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 13,
    textAlign: 'center',
  },
  cardBoasVindas: {
    backgroundColor: '#111916',
    borderWidth: 1,
    borderColor: '#52616D',
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
  },
  cardTitulo: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 9,
  },
  cardDescricao: {
    color: '#D0D9E0',
    fontSize: 14,
    lineHeight: 22,
  },
  botao: {
    backgroundColor: '#39F500',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2FFAB',
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 5,
    shadowColor: '#B5FF35',
    shadowOpacity: 0.22,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 7,
  },
  botaoSecundario: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#39F500',
  },
  textoBotao: {
    color: '#101510',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  textoBotaoSecundario: {
    color: '#B5FF35',
  },
  linhaRadar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#29451A',
    backgroundColor: '#101713',
  },
  pontoRadar: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B5FF35',
    marginRight: 8,
  },
  radarTexto: {
    color: '#D9F6B8',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  rodape: {
    color: '#AAB8C2',
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 35,
  },
  cabecalho: {
    minHeight: 45,
    justifyContent: 'center',
    marginBottom: 25,
  },
  voltar: {
    marginBottom: 12,
  },
  voltarTexto: {
    color: '#B5FF35',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoPequeno: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2,
  },
  tituloContainer: {
    marginBottom: 25,
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 7,
  },
  descricao: {
    color: '#C4CFD7',
    fontSize: 14,
  },
  rotulo: {
    color: '#B5FF35',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 9,
    letterSpacing: 1,
  },
  campoContainer: {
    marginBottom: 17,
  },
  input: {
    backgroundColor: '#293944',
    borderWidth: 1,
    borderColor: '#29372E',
    borderRadius: 10,
    color: '#FFFFFF',
    fontSize: 16,
    paddingHorizontal: 15,
    paddingVertical: 14,
    minHeight: 52,
  },
  linhaTipos: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  tipoBotao: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#526574',
    backgroundColor: '#293944',
    alignItems: 'center',
  },
  tipoSelecionado: {
    borderColor: '#B5FF35',
    backgroundColor: '#10220E',
  },
  tipoTexto: {
    color: '#D0D9E0',
    fontWeight: 'bold',
    fontSize: 13,
  },
  tipoTextoSelecionado: {
    color: '#B5FF35',
  },
  linkTexto: {
    color: '#B5FF35',
    textAlign: 'center',
    marginTop: 22,
    fontSize: 14,
    fontWeight: 'bold',
  },
  painelTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  bemVindo: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  tipoProfissional: {
    color: '#B5FF35',
    marginTop: 5,
    fontSize: 13,
  },
  statusOnline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10220E',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  bolinhaOnline: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#B5FF35',
    marginRight: 6,
  },
  statusTexto: {
    color: '#B5FF35',
    fontWeight: 'bold',
    fontSize: 10,
  },
  cardDestaque: {
    backgroundColor: '#101713',
    borderColor: '#2C4930',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
  },
  destaquePequeno: {
    color: '#B5FF35',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  destaqueTitulo: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 12,
    lineHeight: 29,
  },
  destaqueDescricao: {
    color: '#D0D9E0',
    fontSize: 13,
    marginTop: 10,
  },

  cardClima: {
    backgroundColor: '#293944',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#526574',
    padding: 17,
    marginBottom: 24,
  },
  climaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  climaRotulo: { color: '#B5FF35', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  climaTitulo: { color: '#FFFFFF', fontSize: 17, fontWeight: '900', marginTop: 5 },
  climaIcone: { fontSize: 30 },
  climaTexto: { color: '#D0D9E0', fontSize: 12, lineHeight: 18, marginTop: 7 },
  climaDados: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#526574' },
  temperatura: { color: '#B5FF35', fontSize: 42, fontWeight: '900', marginRight: 16 },
  climaDetalhes: { flex: 1 },
  climaCondicao: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  previsaoDias: { borderTopWidth: 1, borderTopColor: '#526574', paddingTop: 10, marginTop: 8 },
  previsaoDia: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7 },
  previsaoDiaNome: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', width: 58 },
  previsaoDiaTemp: { color: '#B5FF35', fontSize: 12, fontWeight: 'bold' },
  previsaoDiaChuva: { color: '#D0D9E0', fontSize: 11 },
  erroClima: { color: '#FFD17A', fontSize: 12, marginTop: 10 },
  creditoClima: { color: '#9EADB7', fontSize: 9, textAlign: 'center', marginTop: 10 },
  secaoTitulo: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 15,
  },
  filtros: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  filtroBotao: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#607482',
    paddingVertical: 9,
    paddingHorizontal: 15,
  },
  filtroSelecionado: {
    backgroundColor: '#B5FF35',
    borderColor: '#B5FF35',
  },
  filtroTexto: {
    color: '#C3CBD4',
    fontSize: 12,
    fontWeight: 'bold',
  },
  filtroTextoSelecionado: {
    color: '#101510',
  },
  cardOportunidade: {
    backgroundColor: '#293944',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#526574',
    padding: 17,
    marginBottom: 13,
  },
  oportunidadeTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  oportunidadeTipo: {
    color: '#B5FF35',
    fontSize: 11,
    fontWeight: '900',
  },
  oportunidadeValor: {
    color: '#B5FF35',
    fontSize: 19,
    fontWeight: '900',
  },
  oportunidadeTitulo: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },
  oportunidadeDescricao: {
    color: '#D0D9E0',
    fontSize: 13,
    marginTop: 7,
  },
  distancia: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 12,
  },
  avisoDemo: {
    color: '#E7B84B',
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 13,
  },
  vazio: {
    color: '#D0D9E0',
    textAlign: 'center',
    marginTop: 25,
  },
  menuInferior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#526574',
    marginTop: 25,
    paddingTop: 20,
  },
  menuItem: {
    color: '#D0D9E0',
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuItemAtivo: {
    color: '#B5FF35',
    fontSize: 12,
    fontWeight: '900',
  },
  cardHistorico: {
    backgroundColor: '#293944',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#526574',
    padding: 22,
    marginBottom: 20,
  },
  historicoTitulo: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  historicoDescricao: {
    color: '#D0D9E0',
    fontSize: 14,
    lineHeight: 22,
  },
});
