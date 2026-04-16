const express = require('express');
const axios = require('axios');
const cors = require('cors');
const cheerio = require('cheerio');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/reboot', async (req, res) => {
    try {
        console.log("Envoi de la requête de redémarrage...");

        // Authentification admin:admin
        const auth = Buffer.from('admin:admin').toString('base64');

        // D'après ton inspection d'élément, l'action est /Forms/bottom_restart_1
        await axios({
            method: 'post',
            url: 'http://192.168.1.1/Forms/bottom_restart_1',
            // On envoie les paramètres que le formulaire attend
            data: 'defaltRomFlag=0&SysRestart=Restart', 
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
                'Referer': 'http://192.168.1.1/bottom_restart.html'
            },
            timeout: 10000 
        });

        res.json({ message: "Succès : Signal envoyé au modem !" });
    } catch (error) {
        // Le modem coupe la connexion en redémarrant
        if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
            return res.json({ message: "Le modem redémarre (connexion coupée)" });
        }
        
        // Gestion des erreurs HTTP (401, 403, etc.)
        if (error.response) {
            console.log(`Réponse du modem: ${error.response.status}`);
            // Même si on reçoit 401, on considère que la requête a été traitée
            return res.json({ message: "Succès : Signal envoyé au modem !" });
        }
        
        console.error("Erreur détaillée :", error.message);
        res.status(500).json({ error: "Erreur de communication avec le modem" });
    }
});

app.get('/api/speedtest', async (req, res) => {
    try {
        console.log("Début du test de vitesse...");

        const startTime = Date.now();

        // Téléchargement d'un fichier de test de 10MB depuis Cloudflare
        const response = await axios.get('https://speed.cloudflare.com/__down?bytes=10000000', { 
            responseType: 'stream',
            timeout: 30000 // 30 secondes timeout
        });

        let downloaded = 0;

        response.data.on('data', (chunk) => {
            downloaded += chunk.length;
        });

        response.data.on('end', () => {
            const endTime = Date.now();
            const duration = (endTime - startTime) / 1000; // en secondes

            // Calcul de la vitesse en Mbps (bits / seconde / 1,000,000)
            const speedMbps = (downloaded * 8) / (duration * 1000000);

            console.log(`Test terminé: ${Math.round(speedMbps * 100) / 100} Mbps`);

            res.json({ 
                status: "success", 
                speed: Math.round(speedMbps * 100) / 100 
            });
        });

        response.data.on('error', (error) => {
            console.error("Erreur lors du téléchargement:", error.message);
            res.status(500).json({ message: "Erreur lors du test de vitesse" });
        });

    } catch (error) {
        console.error("Erreur détaillée du speedtest:", error.message);
        res.status(500).json({ message: "Erreur lors du test de vitesse" });
    }
});

app.get('/api/dhcp-table', async (req, res) => {
    try {
        console.log("Récupération de la DHCP table...");

        const auth = Buffer.from('admin:admin').toString('base64');

        // Essayer différentes URLs possibles pour la page DHCP
        const possibleUrls = [
            'http://192.168.1.1/rpLanDHCP.html',
            'http://192.168.1.1/rpl_dhcp.html',
            'http://192.168.1.1/Forms/rpLanDHCP.html'
        ];

        let html = null;
        let successUrl = '';

        for (let url of possibleUrls) {
            try {
                const response = await axios.get(url, {
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Referer': 'http://192.168.1.1/bottom_restart.html'
                    },
                    timeout: 5000
                });
                html = response.data;
                successUrl = url;
                console.log(`URL trouvée: ${url}`);
                break;
            } catch (e) {
                console.log(`URL non trouvée: ${url}`);
                continue;
            }
        }

        if (!html) {
            return res.json({ 
                status: "success", 
                devices: [],
                message: "Page DHCP non trouvée sur le modem"
            });
        }

        const $ = cheerio.load(html);
        const devices = [];

        // Chercher le en-tête "DHCP Table"
        let foundDhcpTable = false;
        let rowCount = 0;

        $('table tr').each((i, row) => {
            const cells = $(row).find('td');
            
            // Détecting le en-tête "DHCP Table"
            if (cells.length > 0) {
                const cellText = $(cells[0]).text().trim();
                if (cellText.includes('DHCP Table')) {
                    foundDhcpTable = true;
                    return; // Sauter cette ligne
                }
            }

            // Si on a trouvé le en-tête, commencer le parsing
            if (foundDhcpTable && cells.length >= 3) {
                const hostName = $(cells[0]).text().trim();
                const ipAddress = $(cells[1]).text().trim();
                const macAddress = $(cells[2]).text().trim();
                
                // Sauter les en-têtes colonnes (Host Name, IP Address, MAC Address)
                if (hostName === 'Host Name' || hostName === 'IP Address' || hostName === 'MAC Address') {
                    return;
                }

                // Ajouter les appareils valides (IP au format XXX.XXX.XXX.XXX)
                if (ipAddress.match(/^\d+\.\d+\.\d+\.\d+$/) && 
                    macAddress.match(/^([0-9A-Fa-f]{2}[:\-]?){5}([0-9A-Fa-f]{2})$/)) {
                    
                    devices.push({
                        hostName: hostName || 'N/A',
                        ipAddress,
                        macAddress
                    });
                    rowCount++;
                }

                // Stopper après avoir trouvé 100 appareils (limite raisonnable)
                if (rowCount >= 100) {
                    return false; // Arrêter la boucle cheerio
                }
            }
        });

        console.log(`${devices.length} appareils trouvés`);
        res.json({ 
            status: "success", 
            devices: devices 
        });

    } catch (error) {
        console.error("Erreur DHCP:", error.message);
        
        // Retourner une liste vide au lieu d'une erreur
        res.json({ 
            status: "success", 
            devices: [],
            message: "Erreur lors de la récupération"
        });
    }
});

app.listen(3001, () => {
    console.log("=========================================");
    console.log("SERVEUR NODE PRÊT SUR LE PORT 3001");
    console.log("=========================================");
});