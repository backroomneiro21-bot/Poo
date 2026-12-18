# (usado pelo identifica.py) encoder de voz do resemblyzer (pesos que vêm dentro do próprio pacote do PyPI, formato antigo de pickle)
import torch, functools
_l = torch.load
torch.load = functools.partial(_l, weights_only=False)
from resemblyzer import VoiceEncoder
ENC = VoiceEncoder('cpu', verbose=False)
torch.load = _l
