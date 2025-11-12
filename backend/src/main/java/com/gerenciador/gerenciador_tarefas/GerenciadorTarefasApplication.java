package com.gerenciador.gerenciador_tarefas; // O pacote raiz

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication // 1. A anotação precisa estar aqui
public class GerenciadorTarefasApplication {

    // 2. O método 'main' precisa estar aqui
    public static void main(String[] args) {
        SpringApplication.run(GerenciadorTarefasApplication.class, args);
    }

}