#!/bin/bash
set -e

# 1. Собрать проект
# npm run build

# 2. Перейти в папку dist
cd dist

# 3. Инициализировать git (если не сделано)
if [ ! -d ".git" ]; then
    git init
    # git remote add origin git@gitlab.com:first319/world-bonus-system.git
    git remote add deploy https://it_wor_kz@muha.it-wor.kz/plesk-git/muha.git
fi

# 4. Переключиться на ветку deploy
git checkout -B deploy

# 5. Добавить изменения и закоммитить
git add .
git commit -m "Deploy: $(date +'%Y-%m-%d %H:%M:%S')"

# 6. Отправить изменения в ветку deploy
git push deploy deploy --force

# Вернуться в корневую папку
cd ..
echo "Deploy to branch 'deploy' complete!"
