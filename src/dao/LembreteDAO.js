// src/dao/LembreteDAO.js

//DAO --> Data Acess Object

import AsyncStorage from "@react-native-async-storage/async-storage";

//CHAVE DE "CONEXÃO"
const CHAVE_LEMBRETES = '@lembretesApp:lembretes';

//async --> assincrona
export async function gravarLembretes(lembretes){
    try{
        //Converte a lista para JSON
        const lembretesJSON = JSON.stringify(lembretes);
        //Grava o JSON (lista) no arquivo
        await AsyncStorage.setItem(CHAVE_LEMBRETES, lembretesJSON);
    }catch(e){
        console.error(e);
    }
}

export async function obterTodos(){
    try{
        //Captura os dados do arquivo (JSON)
        const lembretesJSON = await AsyncStorage.getItem(CHAVE_LEMBRETES);

        const lembretes = (lembretesJSON != null) 
                            ?JSON.parse(lembretesJSON) 
                            : [];
        return lembretes;
    }catch(e){
        console.error('Falha na obtenção dos lembretes');
        return [];
    }
}
