require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))
Pod::Spec.new do |s|
  s.name = 'react-native-smart-onboarding'
  s.version = package['version']
  s.summary = package['description']
  s.homepage = 'https://github.com/NoobDigital/react-native-smart-onboarding'
  s.license = package['license']
  s.authors = { 'Noob Digital' => 'Noob Digital' }
  s.platforms = { :ios => '13.0' }
  s.source = { :git => 'https://github.com/NoobDigital/react-native-smart-onboarding.git', :tag => s.version.to_s }
  s.source_files = 'ios/**/*.{h,m,mm,swift}'
  s.swift_version = '5.0'
  s.dependency 'React-Core'
end