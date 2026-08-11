Workflow pour chaque fonctionnalité (à répéter à chaque fois)
powershell
git checkout master
git pull origin master
git checkout -b feature/<nom>

# ... travail, commits ...

git push -u origin feature/<nom>

Une fois testée et validée par toi : merge dans master (directement en local si tu bosses seul, ou via Pull Request sur GitHub si tu veux garder un historique de revue — je te recommande la PR même seul, ça te permet de tester le diff avant de merger) :

powershell
git checkout master
git merge feature/<nom>
git push origin master
git branch -d feature/<nom>
git push origin --delete feature/<nom>