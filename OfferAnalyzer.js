import React, { useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';

const money = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = v => { const n = Number(String(v || '0').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
function Field({ label, value, onChangeText, placeholder }) {
  return <View style={s.field}><Text style={s.label}>{label}</Text><TextInput style={s.input} value={value} onChangeText={onChangeText} keyboardType="decimal-pad" placeholder={placeholder} placeholderTextColor="#82919A" /></View>;
}

export default function OfferAnalyzer({ onBack, tipo = 'Motoboy' }) {
  const moto = tipo === 'Motoboy';
  const [platform, setPlatform] = useState('Uber');
  const [fare, setFare] = useState('');
  const [pickupKm, setPickupKm] = useState('0');
  const [tripKm, setTripKm] = useState('');
  const [minutes, setMinutes] = useState('');
  const [costKm, setCostKm] = useState(moto ? '0,45' : '0,85');
  const [minKm, setMinKm] = useState(moto ? '1,50' : '2,00');
  const [minHour, setMinHour] = useState('30');
  const [result, setResult] = useState(null);

  const calc = useMemo(() => {
    const value = num(fare), km = num(pickupKm) + num(tripKm), min = num(minutes);
    if (value <= 0 || km <= 0 || min <= 0) return null;
    const grossKm = value / km, grossHour = value / min * 60;
    const cost = km * num(costKm), net = value - cost;
    const kmOk = grossKm >= num(minKm), hourOk = grossHour >= num(minHour);
    const status = net <= 0 || (!kmOk && !hourOk) ? 'red' : kmOk && hourOk ? 'green' : 'yellow';
    return { value, km, min, grossKm, grossHour, cost, net, netHour: net / min * 60, kmOk, hourOk, status };
  }, [fare, pickupKm, tripKm, minutes, costKm, minKm, minHour]);

  async function analyze() {
    if (!calc) { Alert.alert('Dados incompletos', 'Informe valor, km da viagem e tempo estimado.'); return; }
    setResult(calc);
    try {
      const old = await AsyncStorage.getItem('@radar_pro_driver/ofertas');
      const list = old ? JSON.parse(old) : [];
      list.unshift({ ...calc, platform, date: new Date().toISOString() });
      await AsyncStorage.setItem('@radar_pro_driver/ofertas', JSON.stringify(list.slice(0, 50)));
    } catch (_) {}
  }

  const color = result?.status === 'green' ? '#B5FF35' : result?.status === 'yellow' ? '#FFC857' : '#FF6464';
  const verdict = result?.status === 'green' ? 'BOA CORRIDA' : result?.status === 'yellow' ? 'ATENÇÃO' : 'NÃO COMPENSA';

  return <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
    <TouchableOpacity onPress={onBack} style={s.back}><Text style={s.backText}>‹ VOLTAR AO PAINEL</Text></TouchableOpacity>
    <Text style={s.kicker}>RADAR PRO DRIVER • COPILOTO</Text>
    <Text style={s.title}>Analisar corrida</Text>
    <Text style={s.sub}>Informe os dados da oferta. O Radar calcula o custo estimado e compara com suas metas.</Text>
    <Text style={s.label}>PLATAFORMA</Text>
    <View style={s.platforms}>{['Uber', '99', 'iFood', '99Food'].map(p => <TouchableOpacity key={p} onPress={() => setPlatform(p)} style={[s.chip, platform === p && s.chipOn]}><Text style={[s.chipText, platform === p && s.chipTextOn]}>{p}</Text></TouchableOpacity>)}</View>
    <View style={s.card}>
      <Field label="Valor oferecido (R$)" value={fare} onChangeText={setFare} placeholder="Ex.: 18,50" />
      <View style={s.row}><View style={s.half}><Field label="Km até a coleta" value={pickupKm} onChangeText={setPickupKm} placeholder="0" /></View><View style={s.half}><Field label="Km da viagem/entrega" value={tripKm} onChangeText={setTripKm} placeholder="Ex.: 8,5" /></View></View>
      <Field label="Tempo total estimado (minutos)" value={minutes} onChangeText={setMinutes} placeholder="Ex.: 24" />
    </View>
    <Text style={s.section}>Suas metas e custos</Text>
    <View style={s.card}>
      <View style={s.row}><View style={s.half}><Field label="Custo do veículo por km (R$)" value={costKm} onChangeText={setCostKm} placeholder="0,45" /></View><View style={s.half}><Field label="Mínimo bruto por km (R$)" value={minKm} onChangeText={setMinKm} placeholder="1,50" /></View></View>
      <Field label="Meta mínima bruta por hora (R$)" value={minHour} onChangeText={setMinHour} placeholder="30" />
      <Text style={s.note}>Valores iniciais ilustrativos. Ajuste o custo conforme combustível, manutenção e desgaste do veículo.</Text>
    </View>
    <TouchableOpacity style={s.button} onPress={analyze}><Text style={s.buttonText}>ANALISAR ESTA CORRIDA</Text></TouchableOpacity>
    {result && <View style={[s.result, { borderColor: color }]}>
      <Text style={[s.verdict, { color }]}>{verdict}</Text>
      <Text style={s.resultSub}>{platform} • {result.km.toFixed(1).replace('.', ',')} km totais • {result.min} min</Text>
      <View style={s.metrics}>
        <View style={s.metric}><Text style={s.metricLabel}>BRUTO / KM</Text><Text style={s.metricValue}>{money(result.grossKm)}</Text></View>
        <View style={s.metric}><Text style={s.metricLabel}>BRUTO / HORA</Text><Text style={s.metricValue}>{money(result.grossHour)}</Text></View>
        <View style={s.metric}><Text style={s.metricLabel}>CUSTO ESTIMADO</Text><Text style={s.metricValue}>{money(result.cost)}</Text></View>
        <View style={s.metric}><Text style={s.metricLabel}>LÍQUIDO ESTIMADO</Text><Text style={[s.metricValue, { color: result.net >= 0 ? '#B5FF35' : '#FF6464' }]}>{money(result.net)}</Text></View>
      </View>
      <Text style={s.detail}>Líquido estimado por hora: {money(result.netHour)}.</Text>
      <Text style={s.detail}>Meta por km: {result.kmOk ? 'atingida' : 'não atingida'} • Meta por hora: {result.hourOk ? 'atingida' : 'não atingida'}.</Text>
      <Text style={s.note}>Estimativa baseada nos dados informados. Considere pedágios, taxas e retorno vazio. O Radar não aceita nem recusa corridas por você.</Text>
    </View>}
    <Text style={s.footer}>RADAR PRO DRIVER • DECIDA COM DADOS</Text>
  </ScrollView>;
}

const s = StyleSheet.create({
  container:{padding:20,paddingBottom:42,backgroundColor:'#18232C',flexGrow:1}, back:{paddingVertical:8,marginBottom:18}, backText:{color:'#B5FF35',fontWeight:'900',fontSize:12},
  kicker:{color:'#B5FF35',fontSize:10,fontWeight:'900',letterSpacing:2}, title:{color:'#FFF',fontSize:30,fontWeight:'900',marginTop:8}, sub:{color:'#C4CFD7',fontSize:13,lineHeight:20,marginTop:8,marginBottom:22},
  label:{color:'#B5FF35',fontSize:11,fontWeight:'900',marginBottom:8}, platforms:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:18}, chip:{borderWidth:1,borderColor:'#526574',borderRadius:18,paddingVertical:10,paddingHorizontal:14,backgroundColor:'#293944'}, chipOn:{borderColor:'#B5FF35',backgroundColor:'#344A29'}, chipText:{color:'#D0D9E0',fontWeight:'bold',fontSize:12}, chipTextOn:{color:'#B5FF35'},
  card:{backgroundColor:'#293944',borderWidth:1,borderColor:'#526574',borderRadius:16,padding:15,marginBottom:18}, field:{flex:1,marginBottom:13}, input:{backgroundColor:'#18232C',borderWidth:1,borderColor:'#526574',borderRadius:10,paddingHorizontal:12,paddingVertical:12,color:'#FFF',fontSize:16}, row:{flexDirection:'row',gap:10}, half:{flex:1},
  section:{color:'#FFF',fontSize:17,fontWeight:'900',marginBottom:12}, note:{color:'#AAB8C2',fontSize:11,lineHeight:17,marginTop:5}, button:{backgroundColor:'#B5FF35',borderRadius:14,paddingVertical:17,alignItems:'center',marginBottom:18}, buttonText:{color:'#101510',fontWeight:'900',letterSpacing:1},
  result:{backgroundColor:'#202F38',borderWidth:2,borderRadius:18,padding:18,marginTop:5}, verdict:{fontSize:24,fontWeight:'900',textAlign:'center'}, resultSub:{color:'#C4CFD7',textAlign:'center',fontSize:12,marginTop:6,marginBottom:18}, metrics:{flexDirection:'row',flexWrap:'wrap',gap:12}, metric:{width:'47%',backgroundColor:'#18232C',borderRadius:10,padding:12}, metricLabel:{color:'#AAB8C2',fontSize:9,fontWeight:'900'}, metricValue:{color:'#FFF',fontSize:18,fontWeight:'900',marginTop:7}, detail:{color:'#D0D9E0',fontSize:12,marginTop:12}, footer:{color:'#81919B',textAlign:'center',fontSize:9,letterSpacing:1.5,marginTop:28}
});