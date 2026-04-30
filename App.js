import { StyleSheet, Text, View, TextInput, FlatList, ScrollView, Button } from 'react-native';
import { useState, useEffect } from 'react';
import Lembrete from './src/componentes/Lembrete';

import * as LembreteDAO from './src/dao/LembreteDAO';

export default function App() {
  const [finalizado, setFinalizado] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [lembretes, setLembretes] = useState([]);
  const [editado, setEditado] = useState(null);

  useEffect(() => {
    async function carregarDados(){
      const dados = await LembreteDAO.obterTodos();
      setLembretes(dados);
    }

    carregarDados();
  }, [])

  async function adicionarLembrete(){
    if(titulo.trim() === ''){
      return;
    }

    let novaLista = [];

    if(editado != null){
      const lembreteEditado = {
        ...editado,
        titulo : titulo,
        conteudo : conteudo,
      }

      novaLista = lembretes.map(item => (item.id === editado.id) 
                                          ? lembreteEditado : item);
      
      setLembretes(novaLista);
      await LembreteDAO.gravarLembretes(novaLista);
    }else{
      const novoLembrete = {
        id : Date.now().toString(),
        titulo : titulo,
        conteudo : conteudo,
        dataCriacao : new Date().toISOString(),
        finalizado : false,
      }
      //Cria uma nova lista com os dados atualizados
      novaLista = [...lembretes, novoLembrete];
      //Atualiza a lista que sera exibida
      setLembretes(novaLista);
      //Grava os dados no arquivo
      await LembreteDAO.gravarLembretes(novaLista);
    }   

    setTitulo('');
    setConteudo('');
    setEditado(null);
  }

  async function finalizarLembrete(lembrete){
    const lembreteAtualizado = {
      ...lembrete,
      finalizado : !lembrete.finalizado,
    }

    const novaLista = lembretes.map(item => (item.id === lembrete.id)
                                      ? lembreteAtualizado : item
    );

    setLembretes(novaLista);

    await LembreteDAO.gravarLembretes(novaLista);
  }

  async function apagarLembrete(id){
    //Cria uma nova lista exceto com o item do ID apagado
    const novaLista = lembretes.filter(item => item.id !== id);
    //Atualiza a lista de exibição
    setLembretes(novaLista);
    //Grava a alteração
    await LembreteDAO.gravarLembretes(novaLista);
  }

  function editarLembrete(lembrete){
    setEditado(lembrete);
    setTitulo(lembrete.titulo);
    setConteudo(lembrete.conteudo);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Minhas Tarefas</Text>
      <ScrollView>
        <View style={styles.inputContainer}>

          <TextInput 
            style={styles.entrada}
            placeholder='Título'
            onChangeText={setTitulo}
            value={titulo} />
          
          <TextInput 
            style={styles.entrada}
            placeholder='Conteúdo'
            onChangeText={setConteudo}
            value={conteudo} />

          <Button title='Gravar' onPress={adicionarLembrete}/>
        </View>
      </ScrollView>

      <FlatList 
        style={styles.lista}
        data={lembretes}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
        <Lembrete item={item} onFinalizar={finalizarLembrete}
                  onApagar={apagarLembrete} onEditar={editarLembrete}/>)} />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, padding: 20
  }, titulo: {
    fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20,
  }, inputContainer: {
    padding: 15, borderRadius: 5, borderWidth: 1,
  }, entrada: {
    borderWidth: 1, padding: 5, marginBottom: 10,
  }, lista: {
    marginTop: 10,
  }
});
