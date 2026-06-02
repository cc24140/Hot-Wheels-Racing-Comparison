from time import sleep, ticks_us, ticks_diff
from umqtt import MQTTClient
import ubinascii
import machine
from machine import Pin, PWM
import network

# =====================================================
# CONFIGURAÇÕES DO VELOCÍMETRO
# =====================================================

distancia_metros = 0.10  # 10 cm entre sensores

sensor1 = Pin(12, Pin.IN, Pin.PULL_UP)
sensor2 = Pin(14, Pin.IN, Pin.PULL_UP)

t1 = 0
t2 = 0
calculado = False

# =====================================================
# CONFIGURAÇÕES DO SERVO
# =====================================================

servo = PWM(Pin(27), freq=50)

def mover_servo(angulo):
    # Conversão simples para SG90
    duty = int(26 + (angulo / 180) * (128 - 26))
    servo.duty(duty)

# Posição inicial
mover_servo(0)

# =====================================================
# CONFIGURAÇÕES MQTT
# =====================================================

mqtt_server = b'615a88cb0705404783bfb16f8937a6f7.s1.eu.hivemq.cloud'
port = 8883

user = b'esp32'
pwd = b'Senha123'

client_id = ubinascii.hexlify(machine.unique_id())

topic_pub = b'velocidade/carrinho'

# Para teste, vamos assinar o mesmo tópico
topic_sub = b'velocidade/carrinho'

# =====================================================
# CALLBACK MQTT
# =====================================================

def receber_mensagem(topic, msg):
    try:
        texto = msg.decode()
    except:
        texto = str(msg)

    print("\nMensagem recebida:")
    print("Topico:", topic)
    print("Mensagem:", texto)

    if "soltar carrinho" in texto.lower():
        print("Comando recebido!")

        mover_servo(90)
        sleep(1)
        mover_servo(0)

# =====================================================
# INTERRUPÇÕES DOS SENSORES
# =====================================================

def disparar_inicio(pin):
    global t1

    if t1 == 0:
        t1 = ticks_us()

def disparar_fim(pin):
    global t2, calculado

    if t1 != 0 and t2 == 0:
        t2 = ticks_us()
        calculado = True

sensor1.irq(trigger=Pin.IRQ_FALLING, handler=disparar_inicio)
sensor2.irq(trigger=Pin.IRQ_FALLING, handler=disparar_fim)

# =====================================================
# WIFI
# =====================================================

rede = network.WLAN(network.STA_IF)

rede.active(True)
rede.connect('Wokwi-GUEST', '')

print("Conectando ao WiFi...", end="")

while not rede.isconnected():
    print(".", end="")
    sleep(0.5)

print("\nConectado! IP:", rede.ifconfig()[0])

# =====================================================
# MQTT
# =====================================================

try:
    client = MQTTClient(
        client_id,
        mqtt_server,
        port=port,
        user=user,
        password=pwd,
        ssl=True,
        ssl_params={"server_hostname": mqtt_server}
    )

    print("Conectando ao Broker HiveMQ...")

    client.connect()

    print("MQTT Conectado com sucesso!")

    client.set_callback(receber_mensagem)

    try:
        client.subscribe(topic_sub)
        print("Inscrito em:", topic_sub)

    except Exception as e:
        print("Erro no subscribe:", e)

except OSError as e:
    print("Erro ao conectar MQTT:", e)
    machine.reset()

print("Sistema pronto!")

# =====================================================
# LOOP PRINCIPAL
# =====================================================

while True:

    # Escuta mensagens MQTT
    try:
        client.check_msg()
    except:
        pass

    # Processa velocidade
    if calculado:

        duracao_us = ticks_diff(t2, t1)

        segundos = duracao_us / 1_000_000

        if segundos > 0:

            v_ms = distancia_metros / segundos
            v_kmh = v_ms * 3.6
            v_escala = v_kmh * 64

            print("\nDetectado!")
            print("Velocidade:", round(v_kmh, 2), "km/h")

            msg = "{'kmh': %.2f, 'escala': %.2f, 'tempo': %.4f}" % (
                v_kmh,
                v_escala,
                segundos
            )

            try:
                client.publish(topic_pub, msg.encode())
                print("Dados enviados para MQTT!")

            except Exception as e:
                print("Falha ao publicar:", e)

        sleep(2)

        t1 = 0
        t2 = 0
        calculado = False

        print("Aguardando novo movimento...")

    sleep(0.1)