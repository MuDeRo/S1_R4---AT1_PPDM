import { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { saveContact, updateContact, verificarNomeExistente } from '../../database/Database.js'

export default function Cadastro({ navigation, route }) {
    const contato = route.params?.contato ?? null;

    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');

    useEffect(() => {
        if (contato) { //se tiver contato, preenche os campos (setar o nome e o telefone), caso contrário, limpa os campos
            setNome(contato.nome ?? '');
            setTelefone(contato.telefone ?? '');
        } else {
            setNome('');
            setTelefone('');
        }
    }, [contato]);

    const salvar = async () => { //salva e atualiza o contato, caso tenha id, atualiza, caso contrário, salva um novo contato
        const nomeLimpo = nome.trim();
        const telefoneLimpo = telefone.trim();


        const nomeExiste = await verificarNomeExistente(nomeLimpo); // Verifica se o nome já existe no banco de dados

        console.log(nomeExiste);


        if (nomeExiste) {
            Alert.alert('Validação', 'O nome já existe. Por favor, digite outro nome.');
            return;
        }

        function validacaoTelefoneRegex(telefone) {
            // Regex para o formato (XX) XXXXX-XXXX
            const regexTelefone = /^\(\d{2}\) \d{5}-\d{4}$/;
            return regexTelefone.test(telefone);
        }

        if (!validacaoTelefoneRegex(telefoneLimpo)) {
            Alert.alert('Validação', 'O telefone deve estar no formato (11) 99999-9999');
            return;
        }

        if (!nomeLimpo || !telefoneLimpo) { //criar mais validações
            Alert.alert('Validacao', 'Informe nome e telefone.');
            return;
        }

        const acao = contato?.id ? //se tiver id, atualiza, caso contrário, salva um novo contato
            updateContact(contato.id, nomeLimpo, telefoneLimpo) :
            saveContact(nomeLimpo, telefoneLimpo);

        acao
            .then(() => navigation.goBack()) //se o cadastro der certo, volta para a tela de lista
            .catch((error) => {
                console.warn('Erro ao salvar contato', error);
                Alert.alert('Erro', 'Nao foi possivel salvar o contato.');
            });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Nome</Text>
            <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Digite o nome"
            />

            <Text style={styles.label}>Telefone</Text>
            <TextInput
                style={styles.input}
                value={telefone}
                onChangeText={setTelefone}
                placeholder="Digite o telefone"
                keyboardType="phone-pad"
            />

            <TouchableOpacity style={styles.botao} onPress={salvar}>
                <Text style={styles.botaoTexto}>{contato?.id ? 'Atualizar' : 'Salvar'}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        padding: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 10,
        padding: 12,
        fontSize: 14,
        marginBottom: 16,
        backgroundColor: '#f9fafb',
    },
    botao: {
        backgroundColor: '#10b981',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    botaoTexto: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
});