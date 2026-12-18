# Home on Cloud

A vacation-rental listing web app inspired by Airbnb. Users can browse stays, list their own property with a photo, and leave star ratings and reviews.

Built with Node.js, Express, MongoDB and EJS, and deployable on AWS EC2.

## Features

- Sign up, log in and log out (Passport local strategy)
- Create, view, edit and delete property listings
- Image uploads stored on Cloudinary
- Only a listing's owner can edit or delete it
- Logged-in users can post reviews with a 1–5 star rating
- Only a review's author can delete it
- Deleting a listing also deletes its reviews
- Server-side validation with Joi and form validation with Bootstrap
- Flash messages for success and error states
- Toggle to show an 18% GST label on the listings page

## Tech Stack

| Layer | Tools |
| --- | --- |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Views | EJS, ejs-mate, Bootstrap 5, Font Awesome |
| Authentication | Passport, passport-local, passport-local-mongoose, express-session |
| File uploads | Multer, Cloudinary |
| Validation | Joi |
| Deployment | AWS EC2, MongoDB Atlas, PM2, Nginx, Let's Encrypt |

## Environment Variables

| Variable | Description |
| --- | --- |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |
| `MONGO_URL` | MongoDB connection string (defaults to local MongoDB) |
| `SESSION_SECRET` | Long random string used to sign session cookies |
| `NODE_ENV` | Set to `production` on the server |

Never commit your `.env` file. It is already in `.gitignore`.

## Run Locally

**Prerequisites:** Node.js 20.19+, MongoDB on port 27017, and a [Cloudinary](https://cloudinary.com/) account.

```bash
git clone https://github.com/priyanshab630-source/Home-on-Cloud.git
cd Home-on-Cloud
npm install
```

Create a `.env` file:

```env
CLOUD_NAME=your_cloud_name
CLOUD_API_KEY=your_api_key
CLOUD_API_SECRET=your_api_secret
SESSION_SECRET=any_long_random_string
```

Then start the app and open http://localhost:3000/listings

```bash
npm start
```

## Deploy on AWS EC2

### Architecture

```
Browser ──HTTPS──> Nginx (80/443) ──> Node app via PM2 (3000) ──> MongoDB Atlas
                                                    └────────────> Cloudinary
```

### 1. Create the database (MongoDB Atlas)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and copy the connection string.
3. Under Network Access, add your EC2 instance's public IP once you have it.

### 2. Launch the EC2 instance

1. Launch an **Ubuntu 22.04 or 24.04** instance (`t3.micro` or `t2.micro` is enough).
2. Create a key pair and keep the `.pem` file safe.
3. Configure the security group:

| Port | Source | Purpose |
| --- | --- | --- |
| 22 | Your IP only | SSH |
| 80 | Anywhere | HTTP |
| 443 | Anywhere | HTTPS |

Do not open port 3000. Nginx is the only public entry point.

4. Allocate an **Elastic IP** and attach it so the address doesn't change on restart.

### 3. Install software

```bash
ssh -i your-key.pem ubuntu@<ELASTIC_IP>

sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git nginx
sudo npm install -g pm2
```

### 4. Get the app running

```bash
git clone https://github.com/priyanshab630-source/Home-on-Cloud.git
cd Home-on-Cloud
npm ci --omit=dev
nano .env
```

Fill `.env` with every variable from the table above, including `NODE_ENV=production`.

Start the app with PM2. Node loads `.env` directly, because the app skips dotenv in production:

```bash
pm2 start app.js --name home-on-cloud --node-args="--env-file=.env"
pm2 startup        # run the command it prints
pm2 save
```

Check that it works with `pm2 logs home-on-cloud`. You should see `connect to DB`.

### 5. Set up Nginx

```bash
sudo nano /etc/nginx/sites-available/home-on-cloud
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/home-on-cloud /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

### 6. Add HTTPS

Point your domain's A record at the Elastic IP, then:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot renews the certificate automatically.

### 7. Deploy updates

```bash
cd ~/Home-on-Cloud
git pull
npm ci --omit=dev
pm2 restart home-on-cloud
```

### Useful commands

| Task | Command |
| --- | --- |
| View logs | `pm2 logs home-on-cloud` |
| Check status | `pm2 status` |
| Restart app | `pm2 restart home-on-cloud` |
| Test Nginx config | `sudo nginx -t` |

### Troubleshooting

- **502 Bad Gateway:** the app isn't running. Check `pm2 logs`.
- **Can't connect to the database:** add the EC2 Elastic IP to Atlas Network Access.
- **Image upload fails:** check the three Cloudinary values in `.env`.
- **Large uploads rejected:** raise `client_max_body_size` in the Nginx config.

## Routes

| Method | Route | Description | Access |
| --- | --- | --- | --- |
| GET | `/listings` | All listings | Public |
| GET | `/listings/new` | New listing form | Logged in |
| POST | `/listings` | Create listing | Logged in |
| GET | `/listings/:id` | Listing details and reviews | Public |
| GET | `/listings/:id/edit` | Edit form | Owner |
| PUT | `/listings/:id` | Update listing | Owner |
| DELETE | `/listings/:id` | Delete listing | Owner |
| POST | `/listings/:id/reviews` | Add review | Logged in |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete review | Review author |
| GET, POST | `/signup` | Register | Public |
| GET, POST | `/login` | Log in | Public |
| GET | `/logout` | Log out | Public |

## Project Structure

```
├── app.js            # App entry point
├── cloudConfig.js    # Cloudinary and storage setup
├── middleware.js     # Auth, ownership and validation checks
├── schema.js         # Joi schemas
├── controllers/      # Route logic
├── models/           # Listing, Review and User models
├── routes/           # Express routers
├── views/            # EJS templates
├── public/           # CSS and client-side JS
├── utils/            # Error class and async wrapper
└── init/             # Sample data and seed script
```

## Roadmap

- [ ] Store sessions in MongoDB (`connect-mongo`) so logins survive restarts
- [ ] Fix the database seed script
- [ ] Working destination search
- [ ] Category filters
- [ ] Map view on listing pages (Mapbox)
- [ ] Show total price including tax

## License

ISC
