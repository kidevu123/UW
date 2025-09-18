import { Client as MinioClient } from 'minio'

const {
  MINIO_ENDPOINT='minio', MINIO_ROOT_USER='intimacy', MINIO_ROOT_PASSWORD='intimacy', MINIO_BUCKET='media'
} = process.env

const minio = new MinioClient({
  endPoint: MINIO_ENDPOINT.replace('http://','').replace('https://','').split(':')[0],
  port: 9000, useSSL: false, accessKey: MINIO_ROOT_USER, secretKey: MINIO_ROOT_PASSWORD
})

async function main(){
  const buckets = await minio.listBuckets()
  if(!buckets.find(b=>b.name===MINIO_BUCKET)){
    await minio.makeBucket(MINIO_BUCKET,'us-east-1')
    console.log('Created bucket', MINIO_BUCKET)
  } else {
    console.log('Bucket exists', MINIO_BUCKET)
  }
}
main().catch(e=>{ console.error(e); process.exit(1) })
