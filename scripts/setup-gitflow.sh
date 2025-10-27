#!/bin/bash

# Configuração inicial do GitFlow
echo "🚀 Configurando GitFlow para ONG Connect Recife..."

# Verificar se é um repositório Git
if [ ! -d ".git" ]; then
    echo "❌ Não é um repositório Git. Inicializando..."
    git init
fi

# Configurar usuário
git config user.name "ONG Connect Team"
git config user.email "dev@ongconnectrecife.org.br"

# Criar branches principais
git checkout -b develop
git checkout -b main

# Configurar GitFlow
git config gitflow.branch.main main
git config gitflow.branch.develop develop
git config gitflow.prefix.feature feature/
git config gitflow.prefix.release release/
git config gitflow.prefix.hotfix hotfix/
git config gitflow.prefix.support support/
git config gitflow.prefix.versiontag v

echo "✅ GitFlow configurado com sucesso!"
echo "📋 Branches: main (produção), develop (desenvolvimento)"