"""Offline OpenAPI structure checks. Run `python spec/validate.py` with PyYAML installed."""
from pathlib import Path
import re

import yaml


class UniqueKeys(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        value = super().construct_mapping(node, deep=deep)
        if len(value) != len(node.value):
            raise ValueError(f"Duplicate YAML key near line {node.start_mark.line + 1}")
        return value


def validate(spec):
    def resolve(ref):
        if not ref.startswith('#/'):
            raise ValueError(f'Expected local reference: {ref}')
        target = spec
        for part in ref[2:].split('/'):
            target = target[part.replace('~1', '/').replace('~0', '~')]
        return target

    def walk(node):
        if isinstance(node, dict):
            if '$ref' in node:
                resolve(node['$ref'])
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    walk(spec)
    assert spec['openapi'] == '3.1.0' and spec['info']['version'] == '1.3.0'
    for path, methods in spec['paths'].items():
        for method, operation in methods.items():
            parameters = [resolve(p['$ref']) if '$ref' in p else p for p in operation.get('parameters', [])]
            assert {p['name'] for p in parameters if p['in'] == 'path' and p['required']} == set(re.findall(r'{([^}]+)}', path)), path
            responses = operation['responses']
            assert any(s.startswith('2') for s in responses), (path, method)
            for status, response in responses.items():
                assert re.fullmatch(r'[1-5]\d\d', status), status
                assert 'description' in (resolve(response['$ref']) if '$ref' in response else response)
            if method == 'post':
                assert {'409', '413', '429'} <= responses.keys(), path
                assert any(p['name'] == 'Idempotency-Key' and p['in'] == 'header' for p in parameters), path
    assert '503' in spec['paths']['/v1/readyz']['get']['responses']
    assert '502' in spec['paths']['/v1/minds/{mindId}/turn']['post']['responses']
    schemas = spec['components']['schemas']
    for name in ('RevocationReceipt', 'DeleteMindResponse'):
        assert {'residualCount', 'verificationScope', 'residualLeakCheck'} <= set(schemas[name]['required'])
    assert 'telemetry' not in schemas['ListedMindSummary']['required']
    assert set(schemas['ErrorResponse']['required']) == {'error', 'code', 'message'}
    return sum(len(methods) for methods in spec['paths'].values())


if __name__ == '__main__':
    document = yaml.load(Path(__file__).with_name('openapi.yaml').read_text(encoding='utf-8'), Loader=UniqueKeys)
    print(f'OpenAPI 3.1 structure, references and {validate(document)} operations passed.')
